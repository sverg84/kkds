"use client";

import * as React from "react";
import { LoadMore, RecipeCard } from "@sverg84/kkds-web";
import { DocBlock } from "../../parts";

const PAGE = 3;
const TOTAL = 9;

export function LoadMoreDemo() {
  const [count, setCount] = React.useState(PAGE);
  const [loading, setLoading] = React.useState(false);
  const [status, setStatus] = React.useState("");

  const loadMore = () => {
    if (loading) return;
    setLoading(true);
    setTimeout(() => {
      const next = Math.min(count + PAGE, TOTAL);
      setStatus(
        `Loaded ${next - count} more recipes. Showing ${next} of ${TOTAL}.`,
      );
      setCount(next);
      setLoading(false);
    }, 700);
  };

  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Continuation control for paged recipe lists, with optional infinite scroll."
        whenToUse={["Recipe discovery, my recipes, favorites grids"]}
        whenNotToUse={["Short lists that fit on one page"]}
        composition="Wire onLoadMore to your pager (e.g. TanStack fetchNextPage). Set autoLoad for infinite scroll; the button remains as the keyboard path. Update statusMessage when a page arrives."
        accessibility="A real button in the tab order (infinite scroll alone is unreachable by keyboard); focus stays on it after loading; each page is announced politely; loading uses Button loading (focusable, aria-busy)."
        example={`<LoadMore
  hasMore={hasNextPage}
  loading={isFetchingNextPage}
  onLoadMore={fetchNextPage}
  statusMessage={\`Loaded \${added} more recipes\`}
  endMessage="You've seen every recipe"
/>`}
      />
      <div className="rounded-xl border bg-card p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {Array.from({ length: count }, (_, i) => (
            <RecipeCard
              key={i}
              title={`Recipe ${i + 1}`}
              prepTime="10 min"
              headingLevel={2}
            />
          ))}
        </div>
        <LoadMore
          hasMore={count < TOTAL}
          loading={loading}
          onLoadMore={loadMore}
          statusMessage={status}
          endMessage="You've seen every recipe."
        />
      </div>
    </div>
  );
}
