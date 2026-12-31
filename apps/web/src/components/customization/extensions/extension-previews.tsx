"use client";

import {
  BlockEditor,
  SlashCommand,
  defaultSlashCommandItems,
  getSlashCommandSuggestion,
} from "@editorcn/block-editor";
import type { SlashCommandSuggestionItem } from "@editorcn/block-editor";
import { RichTextEditor } from "@editorcn/editor";
import { Ai, aiSlashCommandItem } from "@editorcn/extensions/ai";
import { AiBubbleButton, AiMenu } from "@editorcn/extensions/ai-menu";
import { AiToolbar } from "@editorcn/extensions/ai-toolbar";
import { Callout, calloutSlashCommandItem } from "@editorcn/extensions/callout";
import { CalloutToolbar } from "@editorcn/extensions/callout-toolbar";
import { CodeBlock } from "@editorcn/extensions/code-block";
import { ToolbarProvider } from "@editorcn/extensions/core";
import { Embed, embedSlashCommandItem } from "@editorcn/extensions/embed";
import { EmbedToolbar } from "@editorcn/extensions/embed-toolbar";
import { Emoji, emojiSlashCommandItem } from "@editorcn/extensions/emoji";
import { EmojiToolbar } from "@editorcn/extensions/emoji-toolbar";
import { File, fileSlashCommandItem } from "@editorcn/extensions/file";
import type { FileOptions } from "@editorcn/extensions/file";
import { FileToolbar } from "@editorcn/extensions/file-toolbar";
import {
  ImagePlaceholder,
  imagePlaceholderSlashCommandItem,
  ResizableImage,
} from "@editorcn/extensions/image-placeholder";
import { ImagePlaceholderToolbar } from "@editorcn/extensions/image-placeholder-toolbar";
import { Markdown } from "@editorcn/extensions/markdown";
import { MarkdownToolbar } from "@editorcn/extensions/markdown-toolbar";
import { Mention } from "@editorcn/extensions/mention";
import { Mermaid, mermaidSlashCommandItem } from "@editorcn/extensions/mermaid";
import { PasteCleanup } from "@editorcn/extensions/paste-cleanup";
import { Table, tableSlashCommandItem } from "@editorcn/extensions/table";
import { TableHoverOverlay } from "@editorcn/extensions/table-hover-overlay";
import { TableToolbar } from "@editorcn/extensions/table-toolbar";
import { Toggle, toggleSlashCommandItem } from "@editorcn/extensions/toggle";
import type { AnyExtension } from "@tiptap/core";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type { ReactNode } from "react";

import { aiDemoTransport } from "@/lib/ai-demo-transport";
import { searchPeople } from "@/lib/mention-people";

import { OutlinePreview } from "./outline-preview";

import "@editorcn/block-editor/style.css";
import "@editorcn/extensions/ai/style.css";
import "@editorcn/editor/style.css";
import "@editorcn/extensions/table/style.css";
import "@editorcn/extensions/image-placeholder/style.css";
import "@editorcn/extensions/mention/style.css";
import "@editorcn/extensions/code-block/style.css";
import "@editorcn/extensions/callout/style.css";
import "@editorcn/extensions/toggle/style.css";

/* Table alignment + resize handle styling ships with
   @editorcn/extensions/table/style.css (see .ProseMirror.resize-cursor). */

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

interface PreviewConfig {
  aiMenu?: boolean;
  blockContent?: string;
  content: string;
  extensions: AnyExtension[];
  toolbar: ReactNode;
  slashItems?: SlashCommandSuggestionItem[];
}
const PREVIEW_CONFIGS: Record<string, PreviewConfig> = {
  ai: {
    aiMenu: true,
    blockContent:
      "<p>Select the sentence below, then click <strong>Ask AI</strong> in the bubble menu. You can also type <code>/ai</code> on an empty line or press <kbd>Mod</kbd>+<kbd>J</kbd>.</p><p>Our editor let you write, edit and format documents quick, and it stay out of you way.</p><p></p>",
    content:
      "<p>Select the sentence below, then click <strong>Ask AI</strong> in the bubble menu. You can also use the sparkles button in the toolbar or press <kbd>Mod</kbd>+<kbd>J</kbd>.</p><p>Our editor let you write, edit and format documents quick, and it stay out of you way.</p><p></p>",
    extensions: [
      StarterKit,
      Markdown,
      Ai.configure({ transport: aiDemoTransport }),
    ],
    slashItems: [aiSlashCommandItem],
    toolbar: <AiToolbar />,
  },
  callout: {
    content:
      '<div data-type="callout" data-variant="info"><p>Click the icon to switch the callout type or remove it. Callouts hold any block content, like lists:</p><ul><li><p>Press Enter on an empty last line to leave the callout.</p></li></ul></div><div data-type="callout" data-variant="tip"><p>Type <code>&gt; [!WARNING]</code> followed by a space in an empty line to create a warning callout.</p></div><div data-type="callout" data-variant="warning" data-emoji="🔥"><p>Callouts can show a custom emoji instead of the icon.</p></div><p></p>',
    extensions: [StarterKit, Callout],
    slashItems: [calloutSlashCommandItem],
    toolbar: <CalloutToolbar />,
  },
  "code-block": {
    content:
      '<p>Hover the code block to change its language, copy the code, add a caption, or open the actions menu. Set the language to Mermaid to see a live diagram.</p><pre><code class="language-typescript">type User = { id: string; name: string };\n\nexport const greet = (user: User) =&gt; {\n  return "Hello, " + user.name;\n};</code></pre><pre><code class="language-mermaid">graph LR\n  A[Write code] --&gt; B{Looks good?}\n  B --&gt;|Yes| C[Ship it]\n  B --&gt;|No| A</code></pre>',
    extensions: [StarterKit.configure({ codeBlock: false }), CodeBlock],
    toolbar: null,
  },
  embed: {
    content:
      '<p>Click the placeholder below and paste a YouTube link or a link to an audio, image or video file. Select the embed to resize it from either edge, align it, or replace the link. In the block editor, type <code>/embed</code> to insert one.</p><div data-type="embed" data-node="youtube"></div><p></p>',
    extensions: [StarterKit, Embed],
    slashItems: [embedSlashCommandItem],
    toolbar: <EmbedToolbar />,
  },
  emoji: {
    blockContent:
      "<p>Type <code>:</code> and two letters, like <code>:ro</code>, to search emoji by shortcode, name, or keyword. Use the arrow keys to move and Enter or Tab to insert. Typing a full shortcode such as <code>:tada:</code> converts it right away. Type <code>/emoji</code> to open the full picker.</p><p></p>",
    content:
      "<p>Type <code>:</code> and two letters, like <code>:ta</code>, to search emoji by shortcode, name, or keyword. Use the arrow keys to move and Enter or Tab to insert. Typing a full shortcode such as <code>:rocket:</code> converts it right away. The smile button in the toolbar opens the full picker 🎉</p>",
    extensions: [StarterKit, Emoji],
    slashItems: [emojiSlashCommandItem],
    toolbar: <EmojiToolbar />,
  },
  file: {
    content:
      '<p>Click the File button in the toolbar, drop a file into the editor, or type <code>/file</code> in the block editor. Pick a file to preview it locally; it then shows an attachment card you can download.</p><div data-type="file" data-id="report.pdf" data-name="report.pdf" data-size="248320" data-mime="application/pdf"></div><p></p>',
    extensions: [StarterKit, File.configure(demoFileOptions)],
    slashItems: [fileSlashCommandItem],
    toolbar: <FileToolbar />,
  },
  "image-placeholder": {
    content:
      "<p>Click the image button in the toolbar to insert a placeholder, then upload a file or paste an image URL to replace it. The inserted image can be resized from its handles.</p>",
    extensions: [StarterKit, ResizableImage, ImagePlaceholder],
    slashItems: [imagePlaceholderSlashCommandItem],
    toolbar: <ImagePlaceholderToolbar />,
  },
  markdown: {
    content:
      "<p>Copy some markdown, like <code># Heading</code>, <code>- list item</code> or <code>**bold**</code>, and paste it here. It turns into formatted content. Pasting rich text from a web page keeps working as before.</p>",
    extensions: [StarterKit, Markdown.configure({ pasteMarkdown: true })],
    toolbar: <MarkdownToolbar />,
  },
  mention: {
    content:
      '<p>Type <code>@</code> to mention someone, like <span data-type="mention" data-id="3" data-label="Grace Hopper"></span>. Use the arrow keys to move, Enter or Tab to pick, and Esc to close. Backspace removes the whole mention.</p>',
    extensions: [
      StarterKit,
      Mention.configure({ heading: "People", items: searchPeople }),
    ],
    toolbar: null,
  },
  mermaid: {
    content:
      '<p>Hover the diagram to copy, edit or delete it. Edit opens the source next to a live preview; click Apply to save. In the block editor, type <code>/diagram</code> to insert a new one.</p><div data-type="mermaid"><pre><code>graph LR\n  A[Write Mermaid] --&gt; B{Valid?}\n  B --&gt;|Yes| C[Diagram]\n  B --&gt;|No| D[Inline error]\n  D --&gt; A</code></pre></div><p></p>',
    extensions: [StarterKit, Mermaid],
    slashItems: [mermaidSlashCommandItem],
    toolbar: null,
  },
  "paste-cleanup": {
    content:
      "<p>Copy a few paragraphs from Google Docs, Notion, Word, or a web page and paste them here. Bold, italic, links, and lists come through, while fonts, colors, and empty lines are dropped. Press Ctrl+Shift+V (Cmd+Shift+V on Mac) to paste plain text.</p>",
    extensions: [StarterKit, PasteCleanup],
    toolbar: null,
  },
  table: {
    content:
      "<h2>Table</h2><p>Click inside the table, then use the Table control to add or remove rows and columns, merge or split cells, and toggle the header row. In the block editor, type <code>/</code> to insert a table from the command menu.</p><table><thead><tr><th>Feature</th><th>Status</th></tr></thead><tbody><tr><td>Rows</td><td>Add / delete</td></tr><tr><td>Columns</td><td>Add / delete</td></tr><tr><td>Cells</td><td>Merge / split</td></tr></tbody></table>",
    extensions: [StarterKit, Table],
    slashItems: [tableSlashCommandItem],
    toolbar: <TableToolbar />,
  },
  toggle: {
    content:
      '<p>Click the triangle to collapse or expand a section. Press <code>Enter</code> in the title to jump into the content, and <code>Backspace</code> on an empty title to remove the toggle. Toggles hold any block content, including other toggles:</p><details open><summary>What can go inside?</summary><div data-type="detailsContent"><p>Paragraphs, lists, code blocks, tables — and more toggles:</p><details><summary>A nested toggle</summary><div data-type="detailsContent"><p>Collapsed by default. Click the triangle to open it.</p></div></details></div></details><p></p>',
    extensions: [StarterKit, Toggle],
    slashItems: [toggleSlashCommandItem],
    toolbar: null,
  },
};

const ToolbarEditorPreview = ({ config }: { config: PreviewConfig }) => {
  const editor = useEditor({
    content: config.content,
    extensions: config.extensions,
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
  });

  return (
    <div>
      <RichTextEditor editor={editor}>
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Undo />
            <RichTextEditor.Redo />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <ToolbarProvider editor={editor}>{config.toolbar}</ToolbarProvider>
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content>
          <TableHoverOverlay editor={editor} />
        </RichTextEditor.Content>
        {config.aiMenu && (
          <RichTextEditor.BubbleMenu editor={editor}>
            <AiBubbleButton editor={editor} />
          </RichTextEditor.BubbleMenu>
        )}
      </RichTextEditor>
      {config.aiMenu && <AiMenu editor={editor} />}
    </div>
  );
};

const BlockEditorPreview = ({ config }: { config: PreviewConfig }) => {
  const editor = useEditor({
    content: config.blockContent ?? config.content,
    extensions: [
      ...config.extensions,
      Placeholder.configure({ placeholder: "Type / for commands..." }),
      SlashCommand.configure({
        suggestion: getSlashCommandSuggestion([
          ...defaultSlashCommandItems,
          ...(config.slashItems ?? []),
        ]),
      }),
    ],
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
  });

  return (
    <div className="relative rounded-md border border-border">
      <BlockEditor
        bubbleMenuItems={
          config.aiMenu ? (
            <AiBubbleButton className="h-7" editor={editor} />
          ) : undefined
        }
        className="px-4 py-2"
        editor={editor}
      />
      <TableHoverOverlay editor={editor} />
      {config.aiMenu && <AiMenu editor={editor} />}
    </div>
  );
};

export const ExtensionPreview = ({
  slug,
  editor = "toolbar",
}: {
  slug: string;
  editor?: "toolbar" | "block";
}) => {
  if (slug === "table-of-contents") {
    return <OutlinePreview />;
  }
  const config = PREVIEW_CONFIGS[slug];

  return (
    <div className="my-6">
      {editor === "block" ? (
        <BlockEditorPreview config={config} />
      ) : (
        <ToolbarEditorPreview config={config} />
      )}
    </div>
  );
};
