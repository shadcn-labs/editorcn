import type { JSONContent } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";

import type { ClauseField } from "./types";

export const STARTER_KIT = StarterKit.configure({
  code: false,
  codeBlock: false,
  heading: false,
  horizontalRule: false,
  link: false,
});

export const FIELD_CLASS = [
  "rounded-[5px] border border-dashed border-amber-500/50 bg-amber-500/10 px-1 py-px font-medium text-amber-800 dark:text-amber-300",
  "data-filled:border-solid data-filled:border-border data-filled:bg-muted data-filled:text-foreground dark:data-filled:text-foreground",
].join(" ");

export const CLAUSE_EXTENSIONS = [STARTER_KIT];

/** The ids of every field used in the clause, in order, without repeats. */
export const usedFieldIds = (node: JSONContent) => {
  const ids: string[] = [];
  const walk = (current: JSONContent) => {
    if (current.type === "field" && current.attrs?.id) {
      const id = String(current.attrs.id);
      if (!ids.includes(id)) {
        ids.push(id);
      }
    }
    for (const child of current.content ?? []) {
      walk(child);
    }
  };
  walk(node);
  return ids;
};

/**
 * Swaps each field for its value, in bold, so the clause can be read as it
 * will be signed. A field with no value stays as its label in brackets.
 */
export const fillFields = (
  node: JSONContent,
  fields: ClauseField[]
): JSONContent => {
  if (node.type === "field") {
    const field = fields.find((item) => item.id === node.attrs?.id);
    const value = field?.value?.trim();
    return value
      ? { marks: [{ type: "bold" }], text: value, type: "text" }
      : {
          marks: [{ type: "italic" }],
          text: `[${field?.label ?? node.attrs?.label ?? "Field"}]`,
          type: "text",
        };
  }
  return node.content
    ? {
        ...node,
        content: node.content.map((child) => fillFields(child, fields)),
      }
    : node;
};
