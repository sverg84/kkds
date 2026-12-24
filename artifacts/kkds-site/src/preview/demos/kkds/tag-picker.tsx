"use client";

import * as React from "react";
import { TagPicker } from "@sverg84/kkds-web";
import { DocBlock, Stack } from "../../parts";

const OPTIONS = [
  "Weeknight",
  "OnePot",
  "Vegetarian",
  "Spicy",
  "Dessert",
  "Breakfast",
  "Kid friendly",
].map((label) => ({
  value: label.toUpperCase().replace(/\s+/g, "_"),
  label: label.replace(/([a-z])([A-Z])/g, "$1 $2"),
}));

export function TagPickerDemo() {
  const [tags, setTags] = React.useState<string[]>(["WEEKNIGHT"]);
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Multi-select of tags as toggle chips for recipe forms."
        whenToUse={["Choosing several tags from a short known list"]}
        whenNotToUse={[
          "Long or searchable lists — use Combobox with multiple",
          "A single choice — use Select",
        ]}
        composition="Controlled (value/onValueChange) or uncontrolled (defaultValue). Pass name to submit selected values with native forms."
        accessibility="A fieldset named by its legend; the chips are one tab stop (Arrow keys move, Space toggles). Selected chips have aria-pressed plus a check mark and filled style."
        example={`<TagPicker legend="Tags" options={TAG_OPTIONS} value={tags} onValueChange={setTags} />`}
      />
      <div className="rounded-xl border bg-card p-6">
        <Stack label="Controlled">
          <TagPicker
            legend="Tags"
            description="Pick everything that applies."
            options={OPTIONS}
            value={tags}
            onValueChange={setTags}
          />
          <p className="text-xs text-muted-foreground">
            Selected: {tags.join(", ") || "none"}
          </p>
        </Stack>
      </div>
    </div>
  );
}
