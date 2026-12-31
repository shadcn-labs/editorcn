"use client";

import {
  BlockEditor,
  Link,
  SlashCommand,
  getSlashCommandSuggestion,
} from "@editorcn/block-editor";
import { Ai } from "@editorcn/extensions/ai";
import type { AiTransport } from "@editorcn/extensions/ai";
import { AiBubbleButton, AiMenu } from "@editorcn/extensions/ai-menu";
import { Callout } from "@editorcn/extensions/callout";
import { CodeBlock } from "@editorcn/extensions/code-block";
import { Embed } from "@editorcn/extensions/embed";
import { File } from "@editorcn/extensions/file";
import type { FileOptions } from "@editorcn/extensions/file";
import {
  ImagePlaceholder,
  ResizableImage,
} from "@editorcn/extensions/image-placeholder";
import { Markdown } from "@editorcn/extensions/markdown";
import { Mention } from "@editorcn/extensions/mention";
import type { MentionItem } from "@editorcn/extensions/mention";
import { Mermaid } from "@editorcn/extensions/mermaid";
import { PasteCleanup } from "@editorcn/extensions/paste-cleanup";
import { Table } from "@editorcn/extensions/table";
import { TableHoverOverlay } from "@editorcn/extensions/table-hover-overlay";
import { DocumentOutline } from "@editorcn/extensions/table-of-contents";
import { TableOfContents } from "@editorcn/extensions/table-of-contents/table-of-contents";
import { Toggle } from "@editorcn/extensions/toggle";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { useEditor } from "@tiptap/react";
import type { Content, JSONContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Suspense, useRef } from "react";

import { cn } from "@/lib/utils";

import { createSlashItems } from "./slash-items";

import "@editorcn/block-editor/style.css";
import "@editorcn/extensions/ai/style.css";
import "@editorcn/extensions/callout/style.css";
import "@editorcn/extensions/code-block/style.css";
import "@editorcn/extensions/image-placeholder/style.css";
import "@editorcn/extensions/mention/style.css";
import "@editorcn/extensions/table/style.css";
import "@editorcn/extensions/toggle/style.css";

const demoFileOptions: Pick<FileOptions, "getUrl" | "onSubmit"> = {
  getUrl: (attrs) => attrs.id ?? undefined,
  onSubmit: (file) =>
    Promise.resolve({
      id: URL.createObjectURL(file),
      mime: file.type,
      name: file.name,
      size: file.size,
    }),
};

export interface FullBlockEditorProps {
  aiTransport?: AiTransport;
  className?: string;
  content?: Content;
  contentClassName?: string;
  getFileUrl?: FileOptions["getUrl"];
  markdownFilename?: string;
  onChange?: (content: JSONContent) => void;
  onFileSubmit?: FileOptions["onSubmit"];
  placeholder?: string;
  searchUsers?: (query: string) => MentionItem[] | Promise<MentionItem[]>;
  showOutline?: boolean;
}

const findScrollParent = (root: HTMLElement | null) => {
  const content = root?.querySelector<HTMLElement>(".block-editor-content");
  const scrolls =
    content && /auto|scroll/.test(getComputedStyle(content).overflowY);
  return scrolls ? content : window;
};

const FullBlockEditorInner = ({
  aiTransport,
  className,
  content,
  contentClassName,
  getFileUrl = demoFileOptions.getUrl,
  markdownFilename = "document.md",
  onChange,
  onFileSubmit = demoFileOptions.onSubmit,
  placeholder = "Type / for commands...",
  searchUsers = () => [],
  showOutline = true,
}: FullBlockEditorProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const editor = useEditor({
    content,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        link: false,
        underline: false,
      }),
      Placeholder.configure({ placeholder }),
      Underline,
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      TaskList,
      TaskItem.configure({ nested: true }),
      CodeBlock,
      Embed,
      File.configure({
        getUrl: getFileUrl,
        onSubmit: onFileSubmit,
      }),
      Callout,
      Toggle,
      Mermaid,
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion(
          createSlashItems(markdownFilename, Boolean(aiTransport))
        ),
      }),
      ...(aiTransport ? [Ai.configure({ transport: aiTransport })] : []),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Table.configure({ resizable: true }),
      ResizableImage,
      ImagePlaceholder,
      Markdown.configure({ pasteMarkdown: true }),
      PasteCleanup,
      Mention.configure({
        debounce: 0,
        heading: "People",
        items: searchUsers,
      }),
      Link.configure({ autolink: true }),
      ...(showOutline
        ? [
            DocumentOutline.configure({
              scrollParent: () => findScrollParent(rootRef.current),
            }),
          ]
        : []),
    ],
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange?.(current.getJSON()),
    shouldRerenderOnTransaction: false,
  });

  return (
    <div
      className={cn("relative @container min-h-fit", className)}
      ref={rootRef}
    >
      {showOutline && (
        <aside className="pointer-events-none absolute inset-y-0 left-4 z-10 hidden @xl:block">
          <div className="sticky top-0 flex h-full max-h-svh items-center">
            <TableOfContents
              align="center"
              className="pointer-events-auto"
              editor={editor}
            />
          </div>
        </aside>
      )}
      <div className={cn(showOutline && "@xl:px-16", contentClassName)}>
        <div className="relative">
          <BlockEditor
            bubbleMenuItems={
              aiTransport ? (
                <AiBubbleButton className="h-7" editor={editor} />
              ) : undefined
            }
            className="px-2"
            editor={editor}
          />
          <TableHoverOverlay editor={editor} />
          {aiTransport && <AiMenu editor={editor} />}
        </div>
      </div>
    </div>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const FullBlockEditor = (props: FullBlockEditorProps) => (
  <Suspense fallback={null}>
    <FullBlockEditorInner {...props} />
  </Suspense>
);
