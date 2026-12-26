import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { act } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { Link } from "../extensions/link";
import { useLinkMenu } from "./use-link-menu";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const cleanups: (() => void)[] = [];

const runCleanups = () => {
  for (const cleanup of cleanups.splice(0)) {
    cleanup();
  }
};

const createEditor = (content: string) => {
  const element = document.createElement("div");
  document.body.append(element);
  const editor = new Editor({
    content,
    element,
    extensions: [StarterKit.configure({ link: false }), Link],
  });
  cleanups.push(() => {
    editor.destroy();
    element.remove();
  });
  return editor;
};

const Probe = ({ editor, id }: { editor: Editor; id: string }) => {
  const { view } = useLinkMenu(editor);
  return <output data-testid={id}>{view.kind}</output>;
};

const render = async (editors: Record<string, Editor>) => {
  const container = document.createElement("div");
  document.body.append(container);
  let root: Root | undefined;
  await act(() => {
    root = createRoot(container);
    root.render(
      Object.entries(editors).map(([id, editor]) => (
        <Probe editor={editor} id={id} key={id} />
      ))
    );
  });
  cleanups.unshift(() => {
    act(() => root?.unmount());
    container.remove();
  });
  return (id: string) =>
    container.querySelector(`[data-testid="${id}"]`)?.textContent;
};

const pressModK = async (editor: Editor) => {
  const mac = /Mac|iP(hone|[oa]d)/.test(navigator.platform);
  await act(() => {
    editor.view.dom.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        ctrlKey: !mac,
        key: "k",
        metaKey: mac,
      })
    );
  });
};

describe(useLinkMenu, () => {
  afterEach(runCleanups);

  it("opens the link form only in the editor that has focus", async () => {
    const first = createEditor("<p>First editor</p>");
    const second = createEditor("<p>Second editor</p>");
    const kind = await render({ first, second });

    await act(() => {
      second.commands.focus();
      second.commands.selectAll();
    });
    await pressModK(second);

    expect(kind("second")).toBe("form");
    expect(kind("first")).toBe("closed");
  });

  it("previews the link under the caret", async () => {
    const editor = createEditor(
      '<p>Go <a href="https://example.com">there</a> now</p>'
    );
    const kind = await render({ editor });

    await act(() => {
      editor.commands.focus();
      editor.commands.setTextSelection(6);
    });

    expect(kind("editor")).toBe("preview");
  });
});
