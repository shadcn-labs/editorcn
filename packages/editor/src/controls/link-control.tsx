import { useEditorState } from "@tiptap/react";

import { useRichTextEditorContext } from "../core/context";
import { requestLinkForm } from "../core/link";
import { RichTextEditorControl } from "./control";

/**
 * Toolbar button that opens the link form for the selection or the link under
 * the caret. `RichTextEditor.Content` renders the form next to the text it
 * edits, so Mod+K, this button and the hover card's Edit action all open the
 * same form, and only in this editor.
 */
export const LinkControl = () => {
  const { editor, editable, icons, labels } = useRichTextEditorContext();

  const active = useEditorState({
    editor: editor ?? null,
    selector: (ctx) =>
      ctx.editor && !ctx.editor.isDestroyed
        ? ctx.editor.isActive("link")
        : false,
  });

  return (
    <RichTextEditorControl
      active={active ?? false}
      aria-haspopup="dialog"
      aria-label={labels.linkControlLabel}
      className="ec-rte-link-trigger"
      disabled={!(editor && editable)}
      onClick={() => {
        if (editor && !editor.isDestroyed) {
          requestLinkForm(editor);
        }
      }}
      title={labels.linkControlLabel}
    >
      {icons.linkControlIcon}
    </RichTextEditorControl>
  );
};
