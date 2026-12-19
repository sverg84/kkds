"use client";

import * as React from "react";
import { ImageDropzone } from "@sverg84/kkds-react";
import { DocBlock, Stack } from "../../parts";

export function ImageDropzoneDemo() {
  const [file, setFile] = React.useState<File | null | undefined>(undefined);
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Pick or drop a recipe photo, with preview, validation, and remove."
        whenToUse={["Recipe create and edit forms"]}
        whenNotToUse={["Multiple files or non-image uploads"]}
        composition="Controlled by value/onValueChange (File | null). Pass existingImageUrl when editing; pass error for upload failures from the server. accept (extensions, MIME types or image/*) is checked against the file's contents, not its name, so a renamed file is refused. Recognised formats: JPEG, PNG, GIF, WebP, AVIF, HEIC/HEIF, BMP. Still validate uploads on the server."
        accessibility="A real file input, visually hidden but focusable, inside a visible label styled as the drop target: Tab reaches it, Enter/Space opens the picker. Drag-and-drop is an enhancement. Description and errors are linked via aria-describedby; selection and errors are announced; Remove returns focus to the input."
        example={`<ImageDropzone value={photo} onValueChange={setPhoto} existingImageUrl={recipe.image?.src} />`}
      />
      <div className="rounded-xl border bg-card p-6">
        <Stack label="Interactive">
          <div className="max-w-md">
            <ImageDropzone value={file} onValueChange={setFile} maxSizeMb={5} />
          </div>
        </Stack>
      </div>
    </div>
  );
}
