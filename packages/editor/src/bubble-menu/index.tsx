import { isTextSelection } from "@tiptap/core";
import type { Selection, Transaction } from "@tiptap/pm/state";
import { PluginKey } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";
import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { Separator } from "../ui";
import { ColorSelector } from "./color-selector";
import { TextButtons, getTextItems } from "./text-buttons";

export interface BubbleMenuProps {
  editor: Editor | null;
  children?: ReactNode;
}

const HIDE_BUBBLE_MENU_META = "hideBubbleMenu";

export const BubbleMenu = ({ editor, children }: BubbleMenuProps) => {
  const [pluginKey] = useState(() => new PluginKey("richTextEditorBubbleMenu"));
  const [hiddenFor, setHiddenFor] = useState<Selection | null>(null);

  useEffect(() => {
    if (!editor) {
      return;
    }
    const hide = ({ transaction }: { transaction: Transaction }) => {
      setHiddenFor((current) => {
        if (transaction.getMeta(HIDE_BUBBLE_MENU_META)) {
          return transaction.selection;
        }
        return current?.eq(transaction.selection) ? current : null;
      });
    };
    editor.on("transaction", hide);
    return () => {
      editor.off("transaction", hide);
    };
  }, [editor]);

  const shouldShow = useCallback(
    ({
      editor: ed,
      state,
    }: {
      editor: Editor;
      state: { selection: { empty: boolean } };
    }) => {
      const { selection } = state;
      if (!ed.isEditable) {
        return false;
      }
      if (selection.empty || ed.isActive("codeBlock")) {
        return false;
      }
      if (!selection.empty && !isTextSelection(selection)) {
        return false;
      }
      return true;
    },
    []
  );

  if (!editor) {
    return null;
  }

  const hasText = getTextItems(editor).length > 0;
  const hasColor = editor.extensionManager.extensions.some(
    (ext) => ext.name === "color" || ext.name === "highlight"
  );

  if (!(children || hasText || hasColor)) {
    return null;
  }

  return (
    <TiptapBubbleMenu
      className="z-50"
      editor={editor}
      options={{ offset: 8, placement: "top" }}
      pluginKey={pluginKey}
      shouldShow={shouldShow}
    >
      {hiddenFor === null && (
        <div className="rte-bubble-menu flex ec-rte-bubble-menu items-center">
          {children}
          {children && (hasText || hasColor) && <Separator />}
          {hasText && <TextButtons editor={editor} />}
          {hasText && hasColor && <Separator />}
          {hasColor && <ColorSelector editor={editor} />}
        </div>
      )}
    </TiptapBubbleMenu>
  );
};
