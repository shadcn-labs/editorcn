import { extensionPresent } from "../core/detection";
import type { SlashCommandItem } from "../core/types";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const videoSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    if (!extensionPresent(editor, "video") || !editor.can().setVideo("")) {
      return;
    }
    editor.chain().focus().deleteRange(range).setVideo("").run();
  },
  description: "Insert a video, then enter its source URL.",
  id: "video",
  keywords: ["video", "media", "playback", "mp4"],
  title: "Video",
};
