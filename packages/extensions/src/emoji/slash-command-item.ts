import { Smile } from "lucide-react";
import { createElement } from "react";

import type { SlashCommandItem } from "../core/types";
import { openEmojiPicker } from "./picker-menu";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const emojiSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    editor.chain().focus().deleteRange(range).run();
    openEmojiPicker(editor);
  },
  description: "Pick an emoji from the full picker.",
  icon: createElement(Smile),
  id: "emoji",
  keywords: ["emoji", "emoticon", "smiley", "icon", "reaction"],
  title: "Emoji",
};
