import { defaultSlashCommandItems } from "@editorcn/block-editor";
import type { SlashCommandSuggestionItem } from "@editorcn/block-editor";
import { Toggle, toggleSlashCommandItem } from "@editorcn/extensions/toggle";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { StarterKit } from "@tiptap/starter-kit";

export const SLASH_ITEMS: SlashCommandSuggestionItem[] = [
  ...defaultSlashCommandItems,
  toggleSlashCommandItem,
];

// Server-safe: pass these to the Static Renderer or generateHTML().
export const NOTE_EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false },
  }),
  TaskList,
  TaskItem.configure({ nested: true }),
  Toggle,
];

export const countWords = (text: string) =>
  text.split(/\s+/).filter(Boolean).length;
