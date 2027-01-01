import { defaultSlashCommandItems } from "@editorcn/block-editor";
import type { SlashCommandSuggestionItem } from "@editorcn/block-editor";
import { aiSlashCommandItem } from "@editorcn/extensions/ai";
import { calloutSlashCommandItem } from "@editorcn/extensions/callout";
import { embedSlashCommandItem } from "@editorcn/extensions/embed";
import { fileSlashCommandItem } from "@editorcn/extensions/file";
import { imagePlaceholderSlashCommandItem } from "@editorcn/extensions/image-placeholder";
import { getMarkdownSlashCommandItems } from "@editorcn/extensions/markdown";
import { mermaidSlashCommandItem } from "@editorcn/extensions/mermaid";
import { tableSlashCommandItem } from "@editorcn/extensions/table";
import { toggleSlashCommandItem } from "@editorcn/extensions/toggle";

export const createSlashItems = (
  markdownFilename: string,
  { ai = false, files = false }: { ai?: boolean; files?: boolean } = {}
): SlashCommandSuggestionItem[] => [
  ...(ai ? [aiSlashCommandItem] : []),
  ...defaultSlashCommandItems,
  imagePlaceholderSlashCommandItem,
  tableSlashCommandItem,
  calloutSlashCommandItem,
  embedSlashCommandItem,
  ...(files ? [fileSlashCommandItem] : []),
  toggleSlashCommandItem,
  mermaidSlashCommandItem,
  ...getMarkdownSlashCommandItems(markdownFilename),
];
