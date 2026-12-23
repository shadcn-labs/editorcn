import type { Editor } from "@tiptap/core";
import type { ReactNode } from "react";

import type { BlockEditorIcons } from "../icons/icon-types";

export interface BlockEditorLabels {
  paragraphLabel?: string;
  headingLabel?: string;
  bulletListLabel?: string;
  orderedListLabel?: string;
  taskListLabel?: string;
  blockquoteLabel?: string;
  codeBlockLabel?: string;
  dividerLabel?: string;
  linkLabel?: string;
  linkCardLabel?: string;
  linkOpenLabel?: string;
  linkCopyLabel?: string;
  linkCopiedLabel?: string;
  linkEditLabel?: string;
  linkRemoveLabel?: string;
  linkAddTitle?: string;
  linkEditTitle?: string;
  linkTextLabel?: string;
  linkTextPlaceholder?: string;
  linkUrlLabel?: string;
  linkUrlPlaceholder?: string;
  linkNewTabLabel?: string;
  linkInvalidUrl?: string;
  linkSave?: string;
  linkRemove?: string;
}

export type BlockEditorPreset =
  | "document"
  | "block"
  | (string & Record<never, never>);

export interface BlockEditorProps {
  editor: Editor | null;
  bubbleMenuItems?: ReactNode;
  children?: ReactNode;
  className?: string;
  labels?: Partial<BlockEditorLabels>;
  icons?: Partial<BlockEditorIcons>;
  preset?: BlockEditorPreset;
}

export interface BlockEditorContextValue {
  editor: Editor | null;
  bubbleMenuItems?: ReactNode;
  labels: BlockEditorLabels;
  icons: BlockEditorIcons;
  preset: BlockEditorPreset;
}
