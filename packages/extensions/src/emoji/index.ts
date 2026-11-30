import type { MentionItem } from "@editorcn/extensions/mention";
import { renderMentionList } from "@editorcn/extensions/mention/mention-list";
import { Extension, InputRule } from "@tiptap/core";
import { emojis, shortcodeToEmoji } from "@tiptap/extension-emoji";
import { PluginKey } from "@tiptap/pm/state";
import { Suggestion } from "@tiptap/suggestion";

const emojiSuggestionKey = new PluginKey("emojiSuggestion");

export const Emoji = Extension.create({
  addInputRules() {
    return [
      new InputRule({
        find: /(?:^|(?<=\s)):([\w+-]+):$/,
        handler: ({ state, range, match }) => {
          const glyph = shortcodeToEmoji(match[0].slice(1, -1), emojis)?.emoji;
          if (!glyph) {
            return null;
          }
          state.tr.insertText(glyph, range.from, range.to);
        },
      }),
    ];
  },

  addProseMirrorPlugins() {
    return [
      Suggestion<MentionItem>({
        char: ":",
        command: ({ editor, props, range }) => {
          editor.chain().focus().insertContentAt(range, props.id).run();
        },
        editor: this.editor,
        items: ({ query }) => {
          const prefix = query.toLowerCase();
          const matches: MentionItem[] = [];
          for (const entry of emojis) {
            const shortcode = entry.shortcodes.find((code) =>
              code.startsWith(prefix)
            );
            if (shortcode && entry.emoji) {
              matches.push({
                id: entry.emoji,
                label: `${entry.emoji} :${shortcode}:`,
              });
              if (matches.length === 10) {
                break;
              }
            }
          }
          return matches;
        },
        pluginKey: emojiSuggestionKey,
        render: () =>
          renderMentionList({
            heading: "Emoji",
            renderItem: (item) => item.label,
          }),
      }),
    ];
  },

  name: "emoji",
});
