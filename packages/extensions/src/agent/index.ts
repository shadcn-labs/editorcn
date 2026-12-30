import type { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import type { Node as PMNode } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";
import { createChange, definePrimitive } from "@ui-sdk/core";
import type { ChangeDetails } from "@ui-sdk/core";

export type EditorAgentPosition = "cursor" | "start" | "end";

export interface EditorAgentOptions {
  editor?: Editor | null;
  onValueChange?: (value: string, details: ChangeDetails) => void;
}

export interface EditorAgentState {
  value: string;
  selection: string;
  format: "markdown" | "text";
  readOnly: boolean;
}

const hasMarkdown = (editor: Editor) =>
  Boolean(editor.markdown) && typeof editor.getMarkdown === "function";

const readValue = (editor: Editor) =>
  (hasMarkdown(editor) ? editor.getMarkdown() : editor.getText()).trimEnd();

const readSelection = (editor: Editor) => {
  const { from, to } = editor.state.selection;
  return from === to ? "" : editor.state.doc.textBetween(from, to, "\n");
};

const readState = (editor: Editor): EditorAgentState => ({
  format: hasMarkdown(editor) ? "markdown" : "text",
  readOnly: !editor.isEditable,
  selection: readSelection(editor),
  value: readValue(editor),
});

const contentOptions = (editor: Editor) =>
  hasMarkdown(editor) ? { contentType: "markdown" as const } : {};

const findText = (doc: PMNode, search: string) => {
  let found: { from: number; to: number } | null = null;
  doc.descendants((node, pos) => {
    if (found) {
      return false;
    }
    if (!node.isTextblock) {
      return true;
    }
    const text = node.textBetween(0, node.content.size, undefined, "￼");
    const index = text.indexOf(search);
    if (index !== -1) {
      found = { from: pos + 1 + index, to: pos + 1 + index + search.length };
    }
    return false;
  });
  return found as { from: number; to: number } | null;
};

const insertPosition = (editor: Editor, at: EditorAgentPosition) => {
  if (at === "start") {
    return 0;
  }
  if (at === "end") {
    return editor.state.doc.content.size;
  }
  return editor.state.selection.to;
};

export const editorAgent = definePrimitive({
  agent: {
    actions: [
      "setValue",
      "clear",
      "insert",
      "replaceSelection",
      "replaceText",
      "selectText",
      "undo",
      "redo",
    ],
  },
  api: (context) => {
    const change = createChange(context);
    let applying = false;

    const editorOf = () => {
      const { editor } = context.options();
      if (!editor || editor.isDestroyed) {
        throw new Error("The editor isn't ready.");
      }
      if (!editor.isEditable) {
        throw new Error("The editor is read-only.");
      }
      return editor;
    };

    const apply = (reason: string, run: (editor: Editor) => boolean) => {
      const editor = editorOf();
      const before = editor.state.doc;
      applying = true;
      let ran = false;
      try {
        editor.view.dispatch(closeHistory(editor.state.tr));
        ran = run(editor);
        editor.view.dispatch(closeHistory(editor.state.tr));
      } finally {
        applying = false;
      }
      if (!ran || editor.state.doc.eq(before)) {
        return ran;
      }
      const accepted = change("value", readValue(editor), { reason });
      if (!accepted) {
        editor.view.dispatch(
          editor.state.tr
            .replaceWith(0, editor.state.doc.content.size, before.content)
            .setMeta("addToHistory", false)
        );
      }
      context.store.set(readState(editor));
      return accepted;
    };

    let bound = false;
    let detach: (() => void) | undefined;

    const attach = (editor: Editor | null | undefined) => {
      detach?.();
      detach = undefined;
      if (!editor || editor.isDestroyed) {
        return;
      }
      context.store.set(readState(editor));
      const onUpdate = () => {
        if (!applying) {
          change("value", readValue(editor), { reason: "input" });
          context.store.set(readState(editor));
        }
      };
      const onSelection = () => {
        context.store.set({
          readOnly: !editor.isEditable,
          selection: readSelection(editor),
        });
      };
      editor.on("update", onUpdate);
      editor.on("selectionUpdate", onSelection);
      detach = () => {
        editor.off("update", onUpdate);
        editor.off("selectionUpdate", onSelection);
      };
    };

    let current = context.options().editor;
    context.onOptions((next) => {
      if (next.editor !== current) {
        current = next.editor;
        if (bound) {
          attach(current);
        }
      }
    });
    context.onDestroy(() => detach?.());

    const bind = () => {
      bound = true;
      attach(context.options().editor);
      return () => {
        bound = false;
        detach?.();
        detach = undefined;
      };
    };

    return {
      clear: () =>
        apply("clear", (editor) => editor.commands.clearContent(true)),
      insert: (content: string, at: EditorAgentPosition = "end") =>
        apply("insert", (editor) =>
          editor.commands.insertContentAt(
            insertPosition(editor, at),
            content,
            contentOptions(editor)
          )
        ),
      internal: { bind },
      redo: () => apply("redo", (editor) => editor.commands.redo()),
      replaceSelection: (content: string) =>
        apply("replace-selection", (editor) => {
          const { from, to } = editor.state.selection;
          if (from === to) {
            throw new Error("Nothing is selected.");
          }
          return editor.commands.insertContentAt(
            { from, to },
            content,
            contentOptions(editor)
          );
        }),
      replaceText: (search: string, replacement: string) =>
        apply("replace-text", (editor) => {
          const range = findText(editor.state.doc, search);
          if (!range) {
            throw new Error(`"${search}" isn't in the document.`);
          }
          return editor.commands.insertContentAt(range, replacement);
        }),
      selectText: (search: string) => {
        const editor = editorOf();
        const range = findText(editor.state.doc, search);
        if (!range) {
          throw new Error(`"${search}" isn't in the document.`);
        }
        editor.view.dispatch(
          editor.state.tr
            .setSelection(
              TextSelection.create(editor.state.doc, range.from, range.to)
            )
            .scrollIntoView()
        );
        return true;
      },
      setValue: (content: string) =>
        apply("set-value", (editor) =>
          editor.commands.setContent(content, {
            ...contentOptions(editor),
            emitUpdate: true,
          })
        ),
      undo: () => apply("undo", (editor) => editor.commands.undo()),
    };
  },
  controlled: ["value", "selection", "format"],
  name: "rich-text-editor",
  options: {
    editor: "value",
    onValueChange: "callback",
  },
  slots: (slot) => ({
    root: slot<object, { readOnly: boolean }>({
      attrs: (state) => ({
        "data-readonly": state.readOnly ? "" : undefined,
        role: "group",
      }),
      bind: (_el, { api }) => api.internal.bind(),
      state: (state) => ({ readOnly: state.readOnly }),
    }),
  }),
  state: (options: EditorAgentOptions): EditorAgentState =>
    options.editor && !options.editor.isDestroyed
      ? readState(options.editor)
      : { format: "text", readOnly: false, selection: "", value: "" },
});
