import type { Editor } from "@tiptap/react";
import { useEffect, useState } from "react";

import { useOptionalBlockEditorContext } from "../core/context";
import { DEFAULT_BLOCK_EDITOR_LABELS } from "../core/labels";
import { requestLinkForm } from "../core/link";
import { DEFAULT_ICONS } from "../icons/icons";
import { Button } from "../ui";

/**
 * Bubble menu and bottom bar button that opens the block editor's link form
 * for the selection. The form is rendered by `BlockEditor` next to the text,
 * so this button, Mod+K and the hover card's Edit action share one form.
 */
export const LinkSelector = ({ editor }: { editor: Editor }) => {
  const context = useOptionalBlockEditorContext();
  const label =
    context?.labels.linkLabel ?? DEFAULT_BLOCK_EDITOR_LABELS.linkLabel;
  const icon = context?.icons.linkIcon ?? DEFAULT_ICONS.linkIcon;
  const [isLink, setIsLink] = useState(() => editor.isActive("link"));

  useEffect(() => {
    const update = () => setIsLink(editor.isActive("link"));
    editor.on("transaction", update);
    return () => {
      editor.off("transaction", update);
    };
  }, [editor]);

  return (
    <Button
      active={isLink}
      aria-haspopup="dialog"
      aria-label={label}
      onClick={() => requestLinkForm(editor)}
      onMouseDown={(event) => event.preventDefault()}
      title={label}
    >
      {icon}
    </Button>
  );
};
