import { Editor } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import { File as FileExtension } from ".";
import { fileSlashCommandItem } from "./slash-command-item";
import type { FileStorage } from "./types";
import { getPreviewKind } from "./utils";

const HeadlessFile = FileExtension.extend({ addNodeView: () => null });

let editor: Editor | null = null;

const fileHandlerOptions = (target: Editor) => {
  const extension = target.extensionManager.extensions.find(
    (entry) => entry.name === "fileHandler"
  );

  return extension?.options as
    | {
        onDrop?: (editor: Editor, files: File[], position: number) => void;
        onPaste?: (editor: Editor, files: File[], html?: string) => void;
      }
    | undefined;
};

const create = (content: string) => {
  editor = new Editor({
    content,
    extensions: [StarterKit.configure({ trailingNode: false }), HeadlessFile],
  });
  return editor;
};

const kind = (mime: string | null, name = "file") =>
  getPreviewKind({ mime, name });

describe("file", () => {
  afterEach(() => {
    editor?.destroy();
    editor = null;
  });

  it("parses file HTML into attributes", () => {
    const target = create(
      '<div data-type="file" data-id="report.pdf" data-name="Report" data-size="248320" data-mime="application/pdf"></div>'
    );
    expect(target.getJSON().content?.[0]).toMatchObject({
      attrs: {
        id: "report.pdf",
        mime: "application/pdf",
        name: "Report",
        size: 248_320,
      },
      type: "file",
    });
  });

  it("renders the MIME type as data-mime", () => {
    const target = create("<p>Before</p>");
    target.commands.setFile({
      id: "report.pdf",
      mime: "application/pdf",
      name: "Report",
      size: 248_320,
    });
    expect(target.getHTML()).toContain('data-type="file"');
    expect(target.getHTML()).toContain('data-mime="application/pdf"');
  });

  it("does not queue files during capability checks", () => {
    const target = create("<p>Before</p>");
    const file = new File(["x"], "note.txt", { type: "text/plain" });

    expect(target.can().insertFile(file)).toBeTruthy();
    expect(
      (target.storage as unknown as { file: FileStorage }).file.queue.size
    ).toBe(0);
  });

  it("calls insertFile for every dropped and pasted file", () => {
    const target = create("<p>Before</p>");
    const options = fileHandlerOptions(target);
    const dropped = [
      new File(["a"], "a.txt", { type: "text/plain" }),
      new File(["b"], "b.txt", { type: "text/plain" }),
    ];

    expect(options?.onDrop).toBeTypeOf("function");
    options?.onDrop?.(target, dropped, target.state.doc.content.size);
    expect(
      target.getJSON().content?.filter((node) => node.type === "file")
    ).toHaveLength(2);
    expect(
      (target.storage as unknown as { file: FileStorage }).file.queue.size
    ).toBe(2);

    const pasted = [new File(["c"], "c.txt", { type: "text/plain" })];
    options?.onPaste?.(target, pasted);
    expect(
      target.getJSON().content?.filter((node) => node.type === "file")
    ).toHaveLength(3);
  });

  it("does not consume pasted files when rich HTML is present", () => {
    const target = create("<p>Before</p>");
    const options = fileHandlerOptions(target);
    const file = new File(["x"], "note.txt", { type: "text/plain" });

    expect(options?.onPaste).toBeTypeOf("function");
    options?.onPaste?.(target, [file], "<p>Rich content</p>");
    expect(
      target.getJSON().content?.filter((node) => node.type === "file")
    ).toHaveLength(0);
  });

  it("rejects an unsupported file through onError", () => {
    const onError = vi.fn<(file: File, error: Error) => void>();
    editor = new Editor({
      content: "<p>Before</p>",
      extensions: [
        StarterKit.configure({ trailingNode: false }),
        FileExtension.configure({ accept: ["image/*"], onError }),
      ],
    });
    const file = new File(["x"], "report.pdf", { type: "application/pdf" });
    expect(editor.commands.insertFile(file)).toBeFalsy();
    expect(onError).toHaveBeenCalledOnce();
  });

  it("round-trips width and alignment in HTML", () => {
    const target = create(
      '<div data-type="file" data-id="a.png" data-mime="image/png" data-width="320" data-align="right"></div>'
    );
    expect(target.getJSON().content?.[0]?.attrs).toMatchObject({
      align: "right",
      width: 320,
    });
    expect(target.getHTML()).toContain('data-width="320"');
    expect(target.getHTML()).toContain('data-align="right"');
  });

  it("inserts an empty block without placeholder metadata", () => {
    const target = create("<p>/file</p>");
    fileSlashCommandItem.command({
      editor: target,
      range: { from: 1, to: 6 },
    });
    const file = target.getJSON().content?.find((node) => node.type === "file");
    expect(file?.attrs).toMatchObject({
      id: null,
      mime: null,
      name: null,
      size: null,
    });
  });

  it("round-trips through Markdown", () => {
    const manager = new MarkdownManager({
      extensions: [StarterKit, HeadlessFile],
    });
    const file = {
      attrs: {
        align: "center",
        id: "file_1",
        mime: "image/png",
        name: 'a "b" <c> & d.png',
        preview: false,
        size: 2048,
        width: 320,
      },
      type: "file",
    };
    const markdown = manager.serialize({
      content: [
        { content: [{ text: "Intro", type: "text" }], type: "paragraph" },
        file,
      ],
      type: "doc",
    });
    expect(manager.parse(markdown).content?.[1]).toMatchObject(file);
  });

  it("keeps the card choice in HTML", () => {
    const target = create(
      '<div data-type="file" data-id="a.pdf" data-preview="false"></div>'
    );
    expect(target.getJSON().content?.[0]?.attrs?.preview).toBeFalsy();
    expect(target.getHTML()).toContain('data-preview="false"');
  });

  it("picks a preview from the MIME type, then the file name", () => {
    expect(kind("application/pdf")).toBe("pdf");
    expect(kind("", "report.PDF")).toBe("pdf");
    expect(kind("text/csv; charset=utf-8")).toBe("text");
    expect(kind("application/ld+json")).toBe("text");
    expect(kind("", "notes.md")).toBe("text");
    expect(kind("video/mp2t", "index.ts")).toBe("text");
    expect(kind("video/mp4", "clip.mp4")).toBe("video");
    expect(kind("application/zip", "a.zip")).toBeNull();
    expect(kind(null)).toBeNull();
  });

  it("writes the file into the HTML and reads it back once", () => {
    editor = new Editor({
      content: {
        content: [
          {
            attrs: { id: "a", mime: "image/png", name: "a.png" },
            type: "file",
          },
          {
            attrs: { id: "b", mime: "text/plain", name: "b.txt" },
            type: "file",
          },
        ],
        type: "doc",
      },
      extensions: [
        StarterKit.configure({ trailingNode: false }),
        HeadlessFile.configure({ getUrl: ({ id }) => `/files/${id}` }),
      ],
    });
    const html = editor.getHTML();
    expect(html).toContain('<img alt="a.png" src="/files/a">');
    expect(html).toContain('href="/files/b"');
    const before = editor.getJSON();
    editor.commands.setContent(html);
    expect(editor.getJSON()).toStrictEqual(before);
  });
});
