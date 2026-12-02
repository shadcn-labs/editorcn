import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";

import { Emoji } from ".";
import { findShortcode, searchEmoji, withTone } from "./utils";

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

describe("emoji search", () => {
  it("ranks exact and prefix shortcodes first", () => {
    expect(searchEmoji("smile", 1)[0]?.name).toBe(
      "grinning face with smiling eyes"
    );
    expect(searchEmoji("thumbs", 1)[0]?.name).toBe("thumbs up");
  });

  it("matches names and keywords across words", () => {
    expect(searchEmoji("red heart").map((e) => e.name)).toContain("red heart");
    expect(searchEmoji("lol").length).toBeGreaterThan(0);
  });

  it("returns nothing for an empty query", () => {
    expect(searchEmoji("   ")).toStrictEqual([]);
  });

  it("finds entries by shortcode case-insensitively", () => {
    expect(findShortcode("Tada")?.name).toBe("party popper");
    expect(findShortcode("nope_not_real")).toBeUndefined();
  });

  it("applies skin tones only to toneable emoji", () => {
    const wave = findShortcode("wave");
    const rocket = findShortcode("rocket");
    expect(wave && withTone(wave, 1)).toBe("👋🏻");
    expect(rocket && withTone(rocket, 1)).toBe("🚀");
  });

  it("tones gendered sequences without dropping the gender selector", () => {
    const [detective] = searchEmoji("woman detective", 1);
    const [golfer] = searchEmoji("man golfing", 1);
    expect(detective && withTone(detective, 1)).toBe(
      "\u{1F575}\u{1F3FB}\u200D\u2640\uFE0F"
    );
    expect(golfer && withTone(golfer, 5)).toBe(
      "\u{1F3CC}\u{1F3FF}\u200D\u2642\uFE0F"
    );
    expect(detective && withTone(detective, 0)).toBe(detective?.emoji);
  });
});
