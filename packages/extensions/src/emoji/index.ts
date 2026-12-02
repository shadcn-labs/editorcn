import { Extension, InputRule } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import { Suggestion } from "@tiptap/suggestion";

import { renderEmojiList } from "./emoji-list";
import type { EmojiEntry } from "./utils";
import {
  findShortcode,
  loadTone,
  rememberEmoji,
  searchEmoji,
  withTone,
} from "./utils";

export interface EmojiOptions {
  maxSuggestions: number;
}

export const emojiSuggestionKey = new PluginKey("emojiSuggestion");

export const Emoji = Extension.create<EmojiOptions>({
  addInputRules() {
    return [
      new InputRule({
        find: /(?:^|(?<=\s)):([\w+-]+):$/,
        handler: ({ state, range, match }) => {
          const entry = findShortcode(match[1] ?? "");
          if (!entry) {
            return null;
          }
          state.tr.insertText(
            withTone(entry, loadTone()),
            range.from,
            range.to
          );
        },
      }),
    ];
  },

  addOptions() {
    return { maxSuggestions: 8 };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion<EmojiEntry>({
        char: ":",
        command: ({ editor, props, range }) => {
          rememberEmoji(props);
          editor
            .chain()
            .focus()
            .insertContentAt(range, withTone(props, loadTone()))
            .run();
        },
        editor: this.editor,
        items: ({ query }) =>
          query.length >= 2
            ? searchEmoji(query, this.options.maxSuggestions)
            : [],
        pluginKey: emojiSuggestionKey,
        render: renderEmojiList,
      }),
    ];
  },

  name: "emoji",
});

export { openEmojiPicker } from "./picker-menu";
export { emojiSlashCommandItem } from "./slash-command-item";
export { EMOJI_GROUPS, findEmoji, findShortcode, searchEmoji } from "./utils";
export type { EmojiEntry, EmojiGroup } from "./utils";
