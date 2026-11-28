import type { SlashCommandItem } from "../core/types";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const fileSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    if (!editor.can().setFile({ id: null })) {
      return;
    }
    editor
      .chain()
      .focus()
      .deleteRange(range)
      .setFile({
        id: null,
        name: "file.pdf",
        size: 0,
        type: "application/pdf",
      })
      .run();
  },
  description: "Attach a file with upload progress and metadata.",
  id: "file",
  keywords: ["file", "attachment", "upload", "document"],
  title: "File",
};
