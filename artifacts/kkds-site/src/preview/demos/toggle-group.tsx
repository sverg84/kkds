import { ToggleGroup, ToggleGroupItem } from "@sverg84/kkds-web";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { DocBlock, Stack } from "../parts";

export function ToggleGroupDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="A set of related toggles sharing one tab stop. Base for TagPicker."
        whenToUse={[
          "Single or multiple choice among a few visible options",
          "View or formatting switches",
        ]}
        whenNotToUse={[
          "Form multi-select of tags — use TagPicker",
          "Navigation — use Tabs or links",
        ]}
        composition="Pass multiple for several pressed items. Items take value; variant and size flow from the group."
        accessibility="Tab into the group once; Arrow keys move; Space/Enter toggles. Name the group with aria-label or aria-labelledby. Icon-only items need aria-label."
        example={`<ToggleGroup aria-label="Text alignment" defaultValue={["left"]}>
  <ToggleGroupItem value="left" aria-label="Align left"><AlignLeft /></ToggleGroupItem>
  …
</ToggleGroup>`}
      />
      <div className="rounded-xl border bg-card p-6 space-y-6">
        <Stack label="Single choice (icon)">
          <ToggleGroup
            aria-label="Text alignment"
            defaultValue={["left"]}
            variant="outline"
          >
            <ToggleGroupItem value="left" aria-label="Align left">
              <AlignLeft />
            </ToggleGroupItem>
            <ToggleGroupItem value="center" aria-label="Align center">
              <AlignCenter />
            </ToggleGroupItem>
            <ToggleGroupItem value="right" aria-label="Align right">
              <AlignRight />
            </ToggleGroupItem>
          </ToggleGroup>
        </Stack>
        <Stack label="Multiple">
          <ToggleGroup
            aria-label="Meals"
            multiple
            defaultValue={["dinner"]}
            variant="outline"
            size="sm"
          >
            <ToggleGroupItem value="breakfast">Breakfast</ToggleGroupItem>
            <ToggleGroupItem value="lunch">Lunch</ToggleGroupItem>
            <ToggleGroupItem value="dinner">Dinner</ToggleGroupItem>
          </ToggleGroup>
        </Stack>
      </div>
    </div>
  );
}
