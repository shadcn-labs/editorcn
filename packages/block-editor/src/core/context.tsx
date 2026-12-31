import type { Editor } from "@tiptap/core";
import { createContext, useContext } from "react";
import type { ReactNode } from "react";

import type { BlockEditorIcons } from "../icons/icon-types";
import { DEFAULT_ICONS } from "../icons/icons";
import { DEFAULT_BLOCK_EDITOR_LABELS } from "./labels";
import type {
  BlockEditorContextValue,
  BlockEditorLabels,
  BlockEditorPreset,
} from "./types";

const BlockEditorContext = createContext<BlockEditorContextValue | null>(null);

export const useBlockEditorContext = () => {
  const ctx = useContext(BlockEditorContext);
  if (!ctx) {
    throw new Error("BlockEditor components must be used within <BlockEditor>");
  }
  return ctx;
};

export const useOptionalBlockEditorContext = () =>
  useContext(BlockEditorContext);

export interface BlockEditorProviderProps {
  editor: Editor | null;
  bubbleMenuItems?: ReactNode;
  children: ReactNode;
  labels?: Partial<BlockEditorLabels>;
  icons?: Partial<BlockEditorIcons>;
  preset?: BlockEditorPreset;
}

export const BlockEditorProvider = ({
  bubbleMenuItems,
  editor,
  children,
  labels,
  icons,
  preset = "block",
}: BlockEditorProviderProps) => {
  const mergedLabels = { ...DEFAULT_BLOCK_EDITOR_LABELS, ...labels };
  const mergedIcons = { ...DEFAULT_ICONS, ...icons };

  return (
    <BlockEditorContext.Provider
      value={{
        bubbleMenuItems,
        editor,
        icons: mergedIcons,
        labels: mergedLabels,
        preset,
      }}
    >
      {children}
    </BlockEditorContext.Provider>
  );
};
