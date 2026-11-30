"use client";

import { DocumentOutline } from "@editorcn/extensions/table-of-contents";
import { TableOfContents } from "@editorcn/extensions/table-of-contents/table-of-contents";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { useId } from "react";

export const OutlinePreview = () => {
  const panelId = useId();
  const editor = useEditor({
    content:
      "<h2>Getting started</h2><p>Rename a heading and its link stays the same. Scroll the document to follow your current section.</p><h3>Installation</h3><p>Add the extension with the shadcn CLI, then register DocumentOutline in your editor.</p><h2>Writing</h2><p>Add your own headings below to see them appear in the outline.</p>",
    extensions: [
      StarterKit,
      DocumentOutline.configure({
        scrollParent: () => document.querySelector(`#${panelId}`) ?? window,
      }),
    ],
    immediatelyRender: false,
  });
  return (
    <div className="grid gap-4 rounded-md border border-border p-4 md:grid-cols-[10rem_1fr]">
      <TableOfContents editor={editor} />
      <div className="max-h-64 overflow-y-auto" id={panelId}>
        <EditorContent
          className="[&_.tiptap]:space-y-8 [&_.tiptap]:outline-none [&_h2]:text-xl [&_h3]:text-lg"
          editor={editor}
        />
      </div>
    </div>
  );
};
