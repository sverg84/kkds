/**
 * Opens a Dependabot PR in KitchenKin for the KKDS version on this commit.
 *
 *   1. Waits until every @sverg84/kkds-* package has this version as `latest`
 *      on npm. A publish can fail for some packages, and npm can take a minute
 *      or more to list a version it has accepted.
 *   2. Starts KitchenKin's Dependabot entry (its .github/dependabot.yml).
 *   3. Follows the Dependabot job and reports the PR it opened.
 *
 * Needs GH_TOKEN with Contents: write on KitchenKin. `--check-only` stops
 * after step 1 and needs no token.
 */
import { appendFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const REPO_ROOT = resolve(import.meta.dirname, "../..");
const MANIFESTS = [
  "lib/kkds-common/package.json",
  "artifacts/kitchenkin-web/package.json",
  "artifacts/kitchenkin-mobile/package.json",
];

const CONSUMER = "sverg84/kitchenkin";
/** Must match an entry in the consumer's dependabot.yml. */
const DEPENDABOT_ENTRY = { package_ecosystem: "bun", directory: "/" };

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const NPM_TIMEOUT = 10 * MINUTE;
const JOB_TIMEOUT = 15 * MINUTE;
const POLL_INTERVAL = 15 * SECOND;
const MAX_TRIGGERS = 3;

const defaultDeps = {
  fetch: (...args) => globalThis.fetch(...args),
  sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
  now: () => Date.now(),
  log: (message) => console.log(message),
};

/** The packages to look for, and the one version they all share. */
export function readRelease(root = REPO_ROOT) {
  const manifests = MANIFESTS.map((path) =>
    JSON.parse(readFileSync(resolve(root, path), "utf8")),
  );
  const versions = new Set(manifests.map((manifest) => manifest.version));
  if (versions.size !== 1) {
    throw new Error(
      `KKDS packages must share one version, found ${[...versions].join(", ")}`,
    );
  }
  return {
    names: manifests.map((manifest) => manifest.name),
    version: manifests[0].version,
  };
}

/** The version npm serves as `latest`, or why it could not be read. */
async function readLatest(name, { fetch }) {
  try {
    const response = await fetch(
      `https://registry.npmjs.org/${name.replace("/", "%2f")}`,
      { headers: { "Cache-Control": "no-cache" } },
    );
    if (!response.ok) return `HTTP ${response.status}`;
    return (await response.json())["dist-tags"]?.latest ?? "no latest version";
  } catch (error) {
    return error.message;
  }
}

/** Resolves once every package has `version` as `latest`; throws if not. */
export async function waitForNpm({ names, version }, deps = defaultDeps) {
  const deadline = deps.now() + NPM_TIMEOUT;
  let pending = names;
  while (true) {
    const found = await Promise.all(
      pending.map(async (name) => [name, await readLatest(name, deps)]),
    );
    const missing = found.filter(([, latest]) => latest !== version);
    if (missing.length === 0) {
      deps.log(`${version} is on npm for ${names.join(", ")}`);
      return;
    }
    const summary = missing
      .map(([name, latest]) => `${name} (latest: ${latest})`)
      .join(", ");
    if (deps.now() >= deadline) {
      throw new Error(`${version} is not on npm for ${summary}`);
    }
    deps.log(`Waiting for ${version} on npm: ${summary}`);
    pending = missing.map(([name]) => name);
    await deps.sleep(POLL_INTERVAL);
  }
}

async function callDependabot(path, init, { fetch, token }) {
  const response = await fetch(
    `https://api.github.com/repos/${CONSUMER}/dependabot/updates${path}`,
    {
      ...init,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2026-03-10",
      },
    },
  );
  if (!response.ok) {
    throw new Error(
      `Dependabot API returned ${response.status}: ${await response.text()}`,
    );
  }
  return { status: response.status, job: await response.json() };
}

const isRunning = (job) =>
  job.status === "queued" || job.status === "in_progress";

async function followJob(job, deps) {
  const deadline = deps.now() + JOB_TIMEOUT;
  let current = job;
  while (isRunning(current)) {
    if (deps.now() >= deadline) {
      throw new Error(`Dependabot job is still running: ${current.html_url}`);
    }
    await deps.sleep(POLL_INTERVAL);
    ({ job: current } = await callDependabot(`/${job.job_id}`, {}, deps));
  }
  return current;
}

/** Runs a Dependabot job that started after this call and returns its result. */
export async function runDependabot(deps) {
  for (let attempt = 1; attempt <= MAX_TRIGGERS; attempt++) {
    const { status, job } = await callDependabot(
      "",
      { method: "POST", body: JSON.stringify(DEPENDABOT_ENTRY) },
      deps,
    );
    deps.log(`Dependabot job ${job.job_id} (${job.status}): ${job.html_url}`);
    const finished = await followJob(job, deps);
    if (status === 201) {
      if (finished.status !== "completed") {
        const errors = finished.errors
          .map(({ type, message }) => `${type}: ${message}`)
          .join("; ");
        throw new Error(
          `Dependabot job ${finished.status}: ${errors || "no details"} (${finished.html_url})`,
        );
      }
      return finished;
    }
    // GitHub returned a job that was running or had started in the last minute.
    // It may have looked at npm before the publish, so start another.
    deps.log("That job started before this run. Triggering a new one.");
    await deps.sleep(MINUTE);
  }
  throw new Error(`Dependabot started no new job in ${MAX_TRIGGERS} attempts`);
}

/** Checks the publish, then opens the PR. Returns a line for the run summary. */
export async function bumpConsumers(release, deps) {
  await waitForNpm(release, deps);
  const job = await runDependabot(deps);
  if (job.pull_requests.length === 0) {
    deps.log(
      `::warning::Dependabot opened no PR for KKDS ${release.version}. ${CONSUMER} may already use it: ${job.html_url}`,
    );
    return `Dependabot opened no PR for KKDS ${release.version} ([job](${job.html_url})).`;
  }
  const links = job.pull_requests.map(
    (number) => `https://github.com/${CONSUMER}/pull/${number}`,
  );
  return `KKDS ${release.version} in ${CONSUMER}: ${links.join(", ")}`;
}

async function main() {
  const release = readRelease();
  if (process.argv.includes("--check-only")) {
    await waitForNpm(release);
    return;
  }
  const token = process.env.GH_TOKEN;
  if (!token) throw new Error("GH_TOKEN is not set");
  const summary = await bumpConsumers(release, { ...defaultDeps, token });
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(`::error::${error.message}`);
    process.exitCode = 1;
  });
}
