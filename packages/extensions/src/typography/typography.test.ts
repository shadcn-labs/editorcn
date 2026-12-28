import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";

import { Typography } from ".";
import type { TypographyOptions } from ".";

let editor: Editor | null = null;

const create = (
  content = "<p></p>",
  options: Partial<TypographyOptions> = {}
) => {
  editor = new Editor({
    content,
    extensions: [
      StarterKit.configure({ trailingNode: false }),
      Typography.configure(options),
    ],
  });
  editor.commands.focus("end");
  return editor;
};

const type = (target: Editor, text: string) => {
  for (const char of text) {
    const { from, to } = target.state.selection;
    const handled = target.view.someProp("handleTextInput", (handler) =>
      handler(target.view, from, to, char, () =>
        target.state.tr.insertText(char, from, to)
      )
    );
    if (!handled) {
      target.view.dispatch(target.state.tr.insertText(char, from, to));
    }
  }
};

const typed = (text: string, options?: Partial<TypographyOptions>) => {
  const target = create("<p></p>", options);
  type(target, text);
  return target.getText();
};

describe("typography", () => {
  afterEach(() => {
    editor?.destroy();
    editor = null;
  });

  it.each([
    ['She said "hi"', "She said \u201Chi\u201D"],
    ["'single' quotes", "\u2018single\u2019 quotes"],
    ["don't", "don\u2019t"],
    ['("nested")', "(\u201Cnested\u201D)"],
    ["wait--what", "wait\u2014what"],
    ["and so...", "and so\u2026"],
    ["a -> b", "a \u2192 b"],
    ["a <- b", "a \u2190 b"],
    ["a => b", "a \u21D2 b"],
    ["(c) (r) (tm)", "\u00A9 \u00AE \u2122"],
    ["(C) (R) (TM)", "\u00A9 \u00AE \u2122"],
    ["1/2 cup ", "\u00BD cup "],
    ["1/4 and 3/4 ", "\u00BC and \u00BE "],
    ["a != b", "a \u2260 b"],
    ["a <= b >= c", "a \u2264 b \u2265 c"],
  ])("turns %j into %j", (input, output) => {
    expect(typed(input)).toBe(output);
  });

  it("leaves fractions inside longer numbers alone", () => {
    expect(typed("11/20 and 1/24 ")).toBe("11/20 and 1/24 ");
  });

  it("turns each rule off on its own", () => {
    expect(typed("a -> b -- c", { rightArrow: false })).toBe("a -> b \u2014 c");
    expect(typed('"x" -- y', { quotes: false })).toBe('"x" \u2014 y');
    expect(typed("(c) 1/2 ", { copyright: false, fractions: false })).toBe(
      "(c) 1/2 "
    );
  });

  it("undoes a replacement with Backspace", () => {
    const target = create();
    type(target, "a ->");
    expect(target.getText()).toBe("a \u2192");
    target.commands.keyboardShortcut("Backspace");
    expect(target.getText()).toBe("a ->");
  });

  it("does nothing inside code blocks", () => {
    const target = create("<pre><code></code></pre>");
    type(target, 'x => "y" -- z');
    expect(target.getText()).toBe('x => "y" -- z');
  });

  it("does nothing inside inline code", () => {
    const target = create("<p><code>a</code></p>");
    type(target, "->");
    expect(target.getHTML()).toBe("<p><code>a-&gt;</code></p>");
  });

  it("still turns --- into a horizontal rule", () => {
    const target = create();
    type(target, "---");
    expect(target.getJSON().content?.[0]?.type).toBe("horizontalRule");
  });
});
