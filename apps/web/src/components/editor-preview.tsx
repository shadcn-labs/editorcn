"use client";

import type { RichTextEditorVariant } from "@editorcn/editor";

import { FullEditor } from "@/components/templates/full-editor";
import { aiDemoTransport } from "@/lib/ai-demo-transport";
import { getDemoFileUrl, submitDemoFile } from "@/lib/file-demo-upload";
import { searchPeople } from "@/lib/mention-people";

const DEMO_CONTENT = `
<h1 style="text-align: center;">Welcome to editorcn</h1>
<p>A rich text editor built on <a href="https://tiptap.dev/">Tiptap</a> and <strong>shadcn/ui</strong>. Every control in the toolbar is a standalone component — pick the ones you need, build your own layout.</p>
<hr>
<h2>Text Formatting</h2>
<p>Use the toolbar to apply <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>strikethrough</s>, <mark>highlighted text</mark>, H<sub>2</sub>O (subscript), and E=mc<sup>2</sup> (superscript). Inline <code>code</code> is also supported.</p>
<h2>AI Writing</h2>
<p>Select the sentence below and click <strong>Ask AI</strong> in the bubble menu, or use the sparkles button in the toolbar. This demo plays back sample replies; connect any model through a transport.</p>
<p>Our editor let you write, edit and format documents quick, and it stay out of you way.</p>
<h2>Headings</h2>
<h3>Heading 3 — Section Title</h3>
<p>Headings from H1 through H6 are available. This editor uses six levels for deep document structure.</p>
<h4>Heading 4 — Subsection</h4>
<p>Nested content under a section. H4 works well for grouped items within an H3 section.</p>
<h5>Heading 5 — Detail</h5>
<p>Fine-grained headings for technical documentation or nested outlines.</p>
<h2>Lists</h2>
<p>Organize content with <strong>bullet lists</strong> and <strong>ordered lists</strong>:</p>
<ul>
  <li>Bullet list item one</li>
  <li>Bullet list with <strong>bold</strong> and <em>italic</em> text</li>
  <li>Nested bullet
    <ul>
      <li>Indented sub-item</li>
      <li>Another sub-item</li>
    </ul>
  </li>
</ul>
<ol>
  <li>First ordered item</li>
  <li>Second ordered item with a <a href="#">link</a></li>
  <li>Third ordered item</li>
</ol>
<h2>Mentions</h2>
<p>Type <code>@</code> to mention someone, like <span data-type="mention" data-id="3" data-label="Grace Hopper"></span>. The picker filters as you type and inserts a mention with a stable id.</p>
<h2>Callouts</h2>
<div data-type="callout" data-variant="tip"><p>Use the <strong>callout</strong> button in the toolbar, or type <code>&gt; [!NOTE]</code> and a space, to highlight a note, tip, or warning. Click the icon to change its type.</p></div>
<h2>Blockquote &amp; Code</h2>
<blockquote><p>A well-placed blockquote adds authority. The left border uses your theme's border color.</p></blockquote>
<p>For longer code snippets, use a <strong>code block</strong>:</p>
<pre><code class="language-javascript">function greet(name) {
  return \`Hello, \${name}! Welcome to editorcn.\`;
}</code></pre>
<h2>Diagrams</h2>
<p>Use the <strong>diagram</strong> button in the toolbar to add a Mermaid diagram. Hover it to copy, edit or delete it:</p>
<div data-type="mermaid"><pre><code class="language-mermaid">graph LR
  A[Write Mermaid] --&gt; B{Looks right?}
  B --&gt;|Yes| C[Apply]
  B --&gt;|No| D[Edit the source]
  D --&gt; B</code></pre></div>
<h2>Alignment</h2>
<p style="text-align: left;">Left aligned — the default for most content.</p>
<p style="text-align: center;">Center aligned — great for headings or callouts.</p>
<p style="text-align: right;">Right aligned — useful for captions or annotations.</p>
<p style="text-align: justify;">Justified text stretches each line to fill the container width, creating clean edges on both sides. This works best for longer paragraphs where readability matters.</p>
<h2>File Attachments</h2>
<p>Use the <strong>File</strong> button in the toolbar, or drop a file into the editor, to upload it with progress. Once uploaded it becomes an attachment card with its name and size.</p>
<h2>Embeds</h2>
<p>Use the <strong>Embed</strong> button to add a media placeholder, then paste a URL to turn it into a YouTube, video, audio or image embed.</p>
<p>Use the <strong>YouTube</strong> and <strong>Twitter</strong> buttons in the toolbar to paste a URL and embed content. Select an embed to see the resize handles — drag to resize. Embeds maintain their dimensions in the document and can be aligned left, center, or right.</p>
<h2>Table</h2>
<p>Tables use fixed-width columns that you can resize by dragging the handles on column edges. Hover over the table to see the controls.</p>
<table>
  <thead>
    <tr>
      <th>Extension</th>
      <th>Type</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Table</td>
      <td>Block</td>
      <td>Resizing</td>
    </tr>
    <tr>
      <td>Image</td>
      <td>Block</td>
      <td>Placeholder</td>
    </tr>
    <tr>
      <td>Highlight</td>
      <td>Mark</td>
      <td>Active</td>
    </tr>
  </tbody>
</table>
<hr>
<p style="text-align: center; color: var(--muted-foreground);">Built with Tiptap, shadcn/ui, and TypeScript. MIT licensed.</p>
`.trim();

export const EditorPreview = ({
  variant = "default",
}: {
  variant?: RichTextEditorVariant;
}) => (
  <FullEditor
    aiTransport={aiDemoTransport}
    className="font-inter [&_.ProseMirror]:text-[15px]"
    content={DEMO_CONTENT}
    getFileUrl={getDemoFileUrl}
    markdownFilename="editorcn.md"
    onFileSubmit={submitDemoFile}
    searchUsers={searchPeople}
    variant={variant}
  />
);
