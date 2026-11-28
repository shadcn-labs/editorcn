import type { SlashCommandItem } from "../core/types";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const embedSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    if (!editor.can().setEmbed("youtube")) {
      return;
    }
    editor.chain().focus().deleteRange(range).setEmbed("youtube").run();
  },
  description: "Embed audio, video, YouTube or an image.",
  id: "embed",
  keywords: ["embed", "youtube", "video", "audio", "image", "media"],
  title: "Embed",
};
