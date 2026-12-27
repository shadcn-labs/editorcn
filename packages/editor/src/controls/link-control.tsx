import { useEditorState } from "@tiptap/react";

import { useRichTextEditorContext } from "../core/context";
import { requestLinkForm } from "../core/link";
import { RichTextEditorControl } from "./control";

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
