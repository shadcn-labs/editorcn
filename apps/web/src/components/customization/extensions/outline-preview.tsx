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
      "<h2>Getting started</h2><p>Rename a heading and its link stays the same. Scroll the document to follow your current section.</p><h3>Installation</h3><p>Add the extension with the shadcn CLI, then register DocumentOutline in your editor.</p><h2>Writing</h2><p>Add your own headings below to see them appear in the outline.</p><p>Links follow the heading, so you can move or reword a section and anything pointing at it still works.</p><h2>Publishing</h2><p>Heading links are saved with the document. The Static Renderer keeps them, so a link to a section opens at the right place on the published page.</p><p>Select a heading in the outline to jump to it. Only this panel scrolls.</p>",
    extensions: [
      StarterKit,
      DocumentOutline.configure({
        scrollParent: () => document.querySelector(`#${panelId}`) ?? window,
      }),
    ],
    immediatelyRender: false,
  });
  return (
    <div className="flex gap-6 rounded-md border border-border p-4">
      <TableOfContents editor={editor} />
      <div
        className="max-h-64 min-w-0 flex-1 overflow-y-auto pr-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent"
        id={panelId}
      >
        <EditorContent
          className="[&_.tiptap]:space-y-8 [&_.tiptap]:outline-none [&_h2]:text-xl [&_h3]:text-lg"
          editor={editor}
        />
      </div>
    </div>
  );
};
