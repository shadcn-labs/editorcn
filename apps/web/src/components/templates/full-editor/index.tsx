"use client";

import {
  Link,
  RichTextEditor,
  TwitterEmbed,
  YouTubeEmbed,
} from "@editorcn/editor";
import type { RichTextEditorVariant } from "@editorcn/editor";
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
import { CharacterCount } from "@tiptap/extension-character-count";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { useEditor } from "@tiptap/react";
import type { Content, JSONContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

import { FullEditorToolbar } from "./toolbar";

import "@editorcn/editor/style.css";
import "@editorcn/extensions/ai/style.css";
import "@editorcn/extensions/callout/style.css";
import "@editorcn/extensions/code-block/style.css";
import "@editorcn/extensions/image-placeholder/style.css";
import "@editorcn/extensions/mention/style.css";
import "@editorcn/extensions/table/style.css";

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

export interface FullEditorProps {
  aiTransport?: AiTransport;
  className?: string;
  content?: Content;
  getFileUrl?: FileOptions["getUrl"];
  markdownFilename?: string;
  onChange?: (content: JSONContent) => void;
  onFileSubmit?: FileOptions["onSubmit"];
  placeholder?: string;
  searchUsers?: (query: string) => MentionItem[] | Promise<MentionItem[]>;
  variant?: RichTextEditorVariant;
}

const FullEditorInner = ({
  aiTransport,
  className,
  content,
  getFileUrl = demoFileOptions.getUrl,
  markdownFilename = "document.md",
  onChange,
  onFileSubmit = demoFileOptions.onSubmit,
  placeholder = "Start typing...",
  searchUsers = () => [],
  variant = "default",
}: FullEditorProps) => {
  const editor = useEditor({
    content,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: false,
        underline: false,
      }),
      Link,
      Underline,
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TwitterEmbed,
      YouTubeEmbed,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      CodeBlock,
      Embed,
      File.configure({
        getUrl: getFileUrl,
        onSubmit: onFileSubmit,
      }),
      Callout,
      Mermaid,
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
      ...(aiTransport ? [Ai.configure({ transport: aiTransport })] : []),
    ],
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange?.(current.getJSON()),
    shouldRerenderOnTransaction: false,
  });

  return (
    <div className={cn("relative", className)}>
      <RichTextEditor editor={editor} variant={variant}>
        <FullEditorToolbar
          ai={Boolean(aiTransport)}
          editor={editor}
          markdownFilename={markdownFilename}
        />
        <RichTextEditor.BubbleMenu editor={editor}>
          {aiTransport && <AiBubbleButton editor={editor} />}
        </RichTextEditor.BubbleMenu>
        <RichTextEditor.Content className="px-2" />
        <RichTextEditor.Footer showWordCount />
      </RichTextEditor>
      <TableHoverOverlay editor={editor} />
      {aiTransport && <AiMenu editor={editor} />}
    </div>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const FullEditor = (props: FullEditorProps) => (
  <Suspense fallback={null}>
    <FullEditorInner {...props} />
  </Suspense>
);
