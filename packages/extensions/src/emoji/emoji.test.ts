import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";

import { Emoji } from ".";

describe("emoji shortcodes", () => {
  it.each([
    [":smile:", "😄"],
    ["Hello :smile:", "Hello 😄"],
    [":not_a_real_shortcode:", ":not_a_real_shortcode:"],
    ["word:smile:", "word:smile:"],
  ])("serializes %s as plain text", (input, output) => {
    const editor = new Editor({ extensions: [StarterKit, Emoji] });
    for (const char of input) {
      const { from, to } = editor.state.selection;
      const handled = editor.view.someProp("handleTextInput", (handler) =>
        handler(editor.view, from, to, char, () =>
          editor.state.tr.insertText(char, from, to)
        )
      );
      if (!handled) {
        editor.view.dispatch(editor.state.tr.insertText(char, from, to));
      }
    }
    expect(editor.getHTML()).toBe(`<p>${output}</p>`);
    expect(editor.getJSON().content?.[0]?.content).toStrictEqual([
      { text: output, type: "text" },
    ]);
    editor.destroy();
  });
});
