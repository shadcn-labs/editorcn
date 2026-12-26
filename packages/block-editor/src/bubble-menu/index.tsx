import { isTextSelection } from "@tiptap/core";
import type { Selection, Transaction } from "@tiptap/pm/state";
import { PluginKey } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";
import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";
import { Fragment, useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { useOptionalBlockEditorContext } from "../core/context";
import { LinkMenu } from "../link/link-menu";
import { Separator } from "../ui";
import { TextAlignSelector } from "./align-selector";
import { ColorSelector } from "./color-selector";
import { LinkSelector } from "./link-selector";
import { NodeSelector } from "./node-selector";
import { TextButtons, getTextItems } from "./text-buttons";

export interface BubbleMenuProps {
  editor: Editor | null;
  children?: ReactNode;
}

const HIDE_BUBBLE_MENU_META = "hideBubbleMenu";

export const BubbleMenu = ({ editor, children }: BubbleMenuProps) => {
  const context = useOptionalBlockEditorContext();
  const items = children ?? context?.bubbleMenuItems;
  const [pluginKey] = useState(() => new PluginKey("blockEditorBubbleMenu"));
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

  const has = (name: string) =>
    editor.extensionManager.extensions.some((ext) => ext.name === name);

  const sections = [
    { id: "items", node: items, show: Boolean(items) },
    { id: "node", node: <NodeSelector editor={editor} />, show: true },
    {
      id: "text",
      node: <TextButtons editor={editor} />,
      show: getTextItems(editor).length > 0,
    },
    {
      id: "color",
      node: <ColorSelector editor={editor} />,
      show: has("color") || has("highlight"),
    },
    { id: "link", node: <LinkSelector editor={editor} />, show: has("link") },
    {
      id: "align",
      node: <TextAlignSelector editor={editor} />,
      show: has("textAlign"),
    },
  ].filter((section) => section.show);

  const menu = (
    <TiptapBubbleMenu
      className="z-50"
      editor={editor}
      options={{ offset: 8, placement: "top" }}
      pluginKey={pluginKey}
      shouldShow={shouldShow}
    >
      {hiddenFor === null && (
        <div className="block-editor-bubble-menu flex ec-block-editor-bubble-menu items-center [@media(hover:none)_and_(pointer:coarse)]:hidden">
          {sections.map((section, index) => (
            <Fragment key={section.id}>
              {index > 0 && <Separator />}
              {section.node}
            </Fragment>
          ))}
        </div>
      )}
    </TiptapBubbleMenu>
  );

  // Outside `BlockEditor` nothing else renders the link form, so the bubble
  // menu brings its own for the link button.
  return context ? (
    menu
  ) : (
    <>
      {menu}
      <LinkMenu editor={editor} />
    </>
  );
};
