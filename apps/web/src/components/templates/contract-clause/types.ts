import type { JSONContent } from "@tiptap/core";

export interface ClauseField {
  id: string;
  label: string;
  /** What the field turns into in Preview. Empty fields show as missing. */
  value?: string;
}

export interface ContractClauseProps {
  className?: string;
  /** The fields people can insert by typing [. */
  fields: ClauseField[];
  initialContent?: JSONContent;
  onChange?: (content: JSONContent) => void;
  placeholder?: string;
  /** Header title, default `Clause`. */
  title?: string;
}
