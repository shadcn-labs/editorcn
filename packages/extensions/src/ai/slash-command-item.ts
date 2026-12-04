import { Sparkles } from "lucide-react";
import { createElement } from "react";

import type { SlashCommandItem } from "../core/types";

/** Slash command item for the `@editorcn/block-editor` menu. */
export const aiSlashCommandItem: SlashCommandItem = {
  command: ({ editor, range }) => {
    editor.chain().focus().deleteRange(range).aiOpen().run();
  },
  description: "Write or edit with AI.",
  group: "AI",
  icon: createElement(Sparkles),
  id: "ai",
  keywords: ["ai", "ask", "write", "generate", "assistant", "continue"],
  title: "Ask AI",
};
