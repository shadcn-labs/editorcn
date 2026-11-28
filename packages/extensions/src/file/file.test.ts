import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import { File as FileExtension } from ".";
import type { FileStorage } from "./types";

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
});
