import { Tabs, TabsContent, TabsList, TabsTrigger } from "@sverg84/kkds-web";

export function TabsDemo() {
  return (
    <div className="max-w-lg space-y-6 rounded-xl border bg-card p-6">
      <p className="text-sm text-muted-foreground">
        Arrow keys move between tabs and select them straight away (automatic
        activation, KKDS&apos;s default). Pass{" "}
        <code>activateOnFocus={"{false}"}</code> to <code>TabsList</code> when a
        panel is slow to show: arrows then only move focus, and Enter or Space
        selects.
      </p>
      <Tabs defaultValue="overview">
        <TabsList aria-label="Project (automatic activation)">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="settings" disabled>
            Settings
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="rounded-md border p-4 text-sm">
          Project summary and recent milestones.
        </TabsContent>
        <TabsContent value="activity" className="rounded-md border p-4 text-sm">
          Latest changes from your team.
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="recipes">
        <TabsList
          aria-label="Profile (manual activation)"
          activateOnFocus={false}
        >
          <TabsTrigger value="recipes">My recipes</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
        </TabsList>
        <TabsContent value="recipes" className="rounded-md border p-4 text-sm">
          Manual activation: press Enter or Space to open a tab.
        </TabsContent>
        <TabsContent
          value="favorites"
          className="rounded-md border p-4 text-sm"
        >
          Recipes you saved.
        </TabsContent>
      </Tabs>
    </div>
  );
}
