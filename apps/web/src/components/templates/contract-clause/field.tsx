"use client";

import { Mention } from "@editorcn/extensions/mention";
import type { Editor } from "@tiptap/core";
import { mergeAttributes } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

import type { ClauseField } from "./types";
import { FIELD_CLASS } from "./utils";

// The fields each editor offers. One extension is shared by every clause, so
// it looks the list up by editor instead of closing over a React ref.
const fieldsByEditor = new WeakMap<Editor, ClauseField[]>();

export const setFields = (editor: Editor, fields: ClauseField[]) => {
  fieldsByEditor.set(editor, fields);
  // Redraw the chips, which look different once they have a value.
  editor.view.dispatch(editor.state.tr);
};

// A fill-in field is an inline chip. It reuses the editorcn Mention menu,
// opened with [ instead of @, under its own node name.
export const Field = Mention.extend({
  addProseMirrorPlugins() {
    const { editor } = this;
    return [
      ...(this.parent?.() ?? []),
      new Plugin({
        key: new PluginKey("fieldValues"),
        props: {
          decorations: ({ doc }) => {
            const filled = new Set(
              (fieldsByEditor.get(editor) ?? [])
                .filter((field) => field.value?.trim())
                .map((field) => field.id)
            );
            const chips: Decoration[] = [];
            doc.descendants((node, pos) => {
              if (node.type.name === "field" && filled.has(node.attrs.id)) {
                chips.push(
                  Decoration.node(pos, pos + node.nodeSize, {
                    "data-filled": "",
                  })
                );
              }
            });
            return DecorationSet.create(doc, chips);
          },
        },
      }),
    ];
  },
  name: "field",
}).configure({
  HTMLAttributes: { class: FIELD_CLASS },
  debounce: 0,
  heading: "Fields",
  items: (query, editor) =>
    (fieldsByEditor.get(editor) ?? [])
      .filter((field) =>
        field.label.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 8)
      .map((field) => ({
        description: field.value || "No value yet",
        id: field.id,
        label: field.label,
      })),
  renderHTML: ({ node, options }) => [
    "span",
    mergeAttributes({ "data-type": "field" }, options.HTMLAttributes),
    String(node.attrs.label ?? node.attrs.id),
  ],
  renderItem: (item) => (
    <span className="flex w-full min-w-0 items-center justify-between gap-4">
      <span className="truncate">{item.label}</span>
      <span className="text-muted-foreground truncate text-xs">
        {item.description}
      </span>
    </span>
  ),
  renderText: ({ node }) => `[${node.attrs.label ?? node.attrs.id}]`,
  suggestion: { pluginKey: new PluginKey("field") },
  trigger: "[",
});
