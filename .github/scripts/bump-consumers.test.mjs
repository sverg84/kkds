import assert from "node:assert/strict";
import { test } from "node:test";

import {
  bumpConsumers,
  readRelease,
  runDependabot,
  waitForNpm,
} from "./bump-consumers.mjs";

const COMMON = "@sverg84/kkds-common";
const WEB = "@sverg84/kkds-web";
const MOBILE = "@sverg84/kkds-mobile";
const release = { names: [COMMON, WEB, MOBILE], version: "1.2.0" };

const makeJob = (overrides) => ({
  job_id: 1,
  status: "completed",
  pull_requests: [],
  errors: [],
  html_url: "https://github.com/job/1",
  ...overrides,
});

/**
 * Fake npm and GitHub on a fake clock. `latest(name, now)` is npm's answer;
 * `triggers` and `polls` are the Dependabot API's answers, in order.
 */
function fakeDeps({ latest = () => "1.2.0", triggers = [], polls = [] } = {}) {
  let time = 0;
  const posts = [];
  const logs = [];
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), { status });
  return {
    posts,
    logs,
    token: "test-token",
    now: () => time,
    sleep: async (ms) => {
      time += ms;
    },
    log: (message) => logs.push(message),
    fetch: async (url, init = {}) => {
      if (url.startsWith("https://registry.npmjs.org/")) {
        const name = decodeURIComponent(new URL(url).pathname.slice(1));
        const version = latest(name, time);
        return version
          ? json({ "dist-tags": { latest: version } })
          : json({}, 404);
      }
      assert.equal(init.headers.Authorization, "Bearer test-token");
      if (init.method === "POST") {
        posts.push({ url, body: JSON.parse(init.body), time });
        const [status, job] = triggers.shift();
        return json(job, status);
      }
      return json(polls.shift());
    },
  };
}

test("the repo's packages share one version", () => {
  const { names, version } = readRelease();
  assert.deepEqual(names, release.names);
  assert.match(version, /^\d+\.\d+\.\d+/);
});

test("a partial publish fails and never starts Dependabot", async () => {
  const deps = fakeDeps({
    latest: (name) => (name === COMMON ? "1.2.0" : "1.1.0"),
  });
  await assert.rejects(bumpConsumers(release, deps), (error) => {
    assert.match(error.message, /kkds-web \(latest: 1\.1\.0\)/);
    assert.match(error.message, /kkds-mobile/);
    assert.doesNotMatch(error.message, /kkds-common/);
    return true;
  });
  assert.equal(deps.posts.length, 0);
});

test("waits for npm to list a version it has accepted", async () => {
  const deps = fakeDeps({
    latest: (name, now) => (name === MOBILE && now < 70_000 ? null : "1.2.0"),
  });
  await waitForNpm(release, deps);
  assert.ok(deps.now() >= 70_000);
});

test("starts the Bun entry and links the PR", async () => {
  const deps = fakeDeps({
    triggers: [[201, makeJob({ status: "queued" })]],
    polls: [
      makeJob({ status: "in_progress" }),
      makeJob({ pull_requests: [42] }),
    ],
  });
  const summary = await bumpConsumers(release, deps);
  assert.match(summary, /sverg84\/kitchenkin\/pull\/42/);
  assert.equal(
    deps.posts[0].url,
    "https://api.github.com/repos/sverg84/kitchenkin/dependabot/updates",
  );
  assert.deepEqual(deps.posts[0].body, {
    package_ecosystem: "bun",
    directory: "/",
  });
});

test("triggers again when GitHub returns an earlier job", async () => {
  const deps = fakeDeps({
    triggers: [
      [202, makeJob({ status: "in_progress" })],
      [201, makeJob({ job_id: 2, pull_requests: [43] })],
    ],
    // The earlier job's own failure must not matter.
    polls: [makeJob({ status: "failed" })],
  });
  const job = await runDependabot(deps);
  assert.equal(job.job_id, 2);
  // An earlier job is returned for a minute after it starts.
  assert.ok(deps.posts[1].time - deps.posts[0].time >= 60_000);
});

test("gives up when no new job ever starts", async () => {
  const deps = fakeDeps({
    triggers: Array.from({ length: 3 }, () => [200, makeJob()]),
  });
  await assert.rejects(runDependabot(deps), /no new job in 3 attempts/);
});

for (const status of ["failed", "cancelled", "completed_with_errors"]) {
  test(`fails when the job ends as ${status}`, async () => {
    const errors = [{ type: "unknown_error", message: "bun install failed" }];
    const deps = fakeDeps({ triggers: [[201, makeJob({ status, errors })]] });
    await assert.rejects(runDependabot(deps), /bun install failed/);
  });
}

test("reports an API error with its status", async () => {
  const deps = fakeDeps({ triggers: [[403, { message: "Forbidden" }]] });
  await assert.rejects(runDependabot(deps), /403.*Forbidden/);
});

test("warns when the job opens no PR", async () => {
  const deps = fakeDeps({ triggers: [[201, makeJob()]] });
  assert.match(await bumpConsumers(release, deps), /opened no PR/);
  assert.ok(deps.logs.some((line) => line.startsWith("::warning::")));
});
