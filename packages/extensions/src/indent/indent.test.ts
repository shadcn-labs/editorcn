import { Editor } from "@tiptap/core";
import { TableKit } from "@tiptap/extension-table";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";

import { Indent, indentPluginKey } from ".";
import type { IndentOptions } from ".";

let editor: Editor | null = null;

const create = (content: string, options: Partial<IndentOptions> = {}) => {
  editor = new Editor({
    content,
    extensions: [
      StarterKit.configure({ trailingNode: false }),
      TableKit,
      Indent.configure(options),
    ],
  });
  return editor;
};

const press = (target: Editor, key: string, shiftKey = false) => {
  const event = new KeyboardEvent("keydown", { key, shiftKey });
  const plugin = indentPluginKey.get(target.state);
  return Boolean(plugin?.props.handleKeyDown?.call(plugin, target.view, event));
};

describe("indent", () => {
  afterEach(() => {
    editor?.destroy();
    editor = null;
  });

  it("indents and outdents paragraphs and headings", () => {
    const target = create("<p>One</p><h2>Two</h2>");
    target.commands.selectAll();
    expect(target.commands.indent()).toBeTruthy();
    target.commands.indent();
    expect(target.getHTML()).toBe(
      '<p data-indent="2" style="margin-inline-start: 4em;">One</p><h2 data-indent="2" style="margin-inline-start: 4em;">Two</h2>'
    );
    target.commands.outdent();
    target.commands.outdent();
    expect(target.getHTML()).toBe("<p>One</p><h2>Two</h2>");
    expect(target.commands.outdent()).toBeFalsy();
  });

  it("parses data-indent and clamps it to maxLevel", () => {
    const target = create(
      '<p data-indent="12">Deep</p><p data-indent="x">Bad</p>',
      {
        maxLevel: 3,
      }
    );
    expect(
      target.getJSON().content?.map((node) => node.attrs?.indent)
    ).toStrictEqual([3, 0]);
    target.commands.setTextSelection(2);
    expect(target.commands.indent()).toBeFalsy();
  });

  it("uses the step size", () => {
    const target = create("<p>One</p>", { step: 1.5 });
    target.commands.indent();
    expect(target.getHTML()).toBe(
      '<p data-indent="1" style="margin-inline-start: 1.5em;">One</p>'
    );
  });

  it("indents with Tab and outdents with Shift+Tab", () => {
    const target = create("<p>One</p>");
    target.commands.setTextSelection(2);
    expect(press(target, "Tab")).toBeTruthy();
    expect(target.getJSON().content?.[0]?.attrs?.indent).toBe(1);
    expect(press(target, "Tab", true)).toBeTruthy();
    expect(target.getJSON().content?.[0]?.attrs?.indent).toBe(0);
    // Nothing left to outdent, so Shift+Tab moves focus as before.
    expect(press(target, "Tab", true)).toBeFalsy();
  });

  it("lets Esc then Tab leave the editor", () => {
    const target = create("<p>One</p>");
    target.commands.setTextSelection(2);
    expect(press(target, "Escape")).toBeFalsy();
    expect(press(target, "Tab")).toBeFalsy();
    expect(target.getJSON().content?.[0]?.attrs?.indent).toBe(0);
    expect(press(target, "Tab")).toBeTruthy();
  });

  it("leaves Tab to lists, code blocks and tables", () => {
    const list = create("<ul><li><p>One</p></li><li><p>Two</p></li></ul>");
    list.commands.setTextSelection(10);
    expect(press(list, "Tab")).toBeFalsy();
    expect(list.commands.indent()).toBeFalsy();
    list.destroy();

    const code = create("<pre><code>x</code></pre>");
    code.commands.setTextSelection(2);
    expect(press(code, "Tab")).toBeFalsy();
    code.destroy();

    const table = create(
      "<table><tbody><tr><td><p>A</p></td><td><p>B</p></td></tr></tbody></table>"
    );
    table.commands.setTextSelection(4);
    expect(press(table, "Tab")).toBeFalsy();
  });

  it("skips Tab handling when keyboard is off", () => {
    const target = create("<p>One</p>", { keyboard: false });
    expect(indentPluginKey.get(target.state)).toBeUndefined();
  });
});
