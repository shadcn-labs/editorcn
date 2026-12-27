import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { act } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { requestLinkForm } from "../core/link";
import { Link } from "../extensions/link";
import { RichTextEditor } from "../index";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const getInput = () => {
  const input = document.querySelector<HTMLInputElement>(
    ".rte-link-editor-input"
  );
  if (!input) {
    throw new Error("Link form is not open");
  }
  return input;
};

describe("link form", () => {
  let container: HTMLElement;
  let editor: Editor;
  let root: Root;
  const onSubmit = vi.fn<() => void>();

  const type = async (value: string) => {
    await act(() => {
      const input = getInput();
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value"
      )?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };

  beforeEach(async () => {
    onSubmit.mockClear();
    container = document.createElement("div");
    document.body.append(container);
    editor = new Editor({
      content: "<p>Hello world</p>",
      extensions: [StarterKit.configure({ link: false }), Link],
    });
    root = createRoot(container);
    await act(() => {
      root.render(
        <form onSubmit={onSubmit}>
          <RichTextEditor editor={editor}>
            <RichTextEditor.Content />
          </RichTextEditor>
        </form>
      );
    });
    await act(() => {
      editor.commands.setTextSelection({ from: 7, to: 12 });
      requestLinkForm(editor);
    });
  });

  afterEach(async () => {
    await act(() => root.unmount());
    editor.destroy();
    container.remove();
  });

  it("is focusable as soon as it opens", () => {
    const menu = document.querySelector<HTMLElement>(".rte-link-menu");
    expect(menu?.style.visibility).not.toBe("hidden");
    expect(document.activeElement).toBe(getInput());
  });

  it("does not submit a form around the editor", async () => {
    await type("example.com");
    await act(() => {
      getInput().form?.requestSubmit();
    });

    expect(editor.getHTML()).toContain('href="https://example.com"');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("keeps typed input when earlier text changes", async () => {
    await type("example.com");
    await act(() => {
      editor.view.dispatch(editor.state.tr.insertText("Oh. ", 1));
    });

    expect(getInput().value).toBe("example.com");
  });
});
