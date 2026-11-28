import type { SlashCommandItem } from "../core/types";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const plantumlSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    if (!editor.can().setPlantUML({ value: null })) {
      return;
    }
    editor
      .chain()
      .focus()
      .deleteRange(range)
      .setPlantUML({ value: "@startuml\nA -> B\n@enduml" })
      .run();
  },
  description: "Draw a UML diagram with PlantUML.",
  id: "plantuml",
  keywords: ["plantuml", "uml", "diagram", "sequence"],
  title: "UML diagram",
};
