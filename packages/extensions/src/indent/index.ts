import { Extension } from "@tiptap/core";
import type { Editor } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { EditorState, Transaction } from "@tiptap/pm/state";

export interface IndentOptions {
  /** Node types that can be indented. */
  types: string[];
  /** Highest indent level. */
  maxLevel: number;
  /** Width of one level, in em. */
  step: number;
  /** Indent with Tab and outdent with Shift+Tab. */
  keyboard: boolean;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    indent: {
      /** Indent the selected paragraphs and headings by one level. */
      indent: () => ReturnType;
      /** Outdent the selected paragraphs and headings by one level. */
      outdent: () => ReturnType;
      /** Set the indent level of the selected paragraphs and headings. */
      setIndent: (level: number) => ReturnType;
    };
  }
}

export const indentPluginKey = new PluginKey("indent");

const TAB_OWNERS = new Set([
  "codeBlock",
  "listItem",
  "taskItem",
  "tableCell",
  "tableHeader",
]);

const clamp = (level: number, max: number) =>
  Math.min(Math.max(Math.round(level), 0), max);

/** Reads an indent level from an attribute or `data-indent` value. */
export const toIndentLevel = (value: unknown, max: number) => {
  const level = Number.parseInt(String(value ?? ""), 10);
  return Number.isNaN(level) ? 0 : clamp(level, max);
};

// Blocks inside these nodes are left alone: lists nest with sinkListItem, and
// code blocks and tables keep their own Tab behavior.
const insideTabOwner = (state: EditorState, pos: number) => {
  const $pos = state.doc.resolve(pos);
  for (let { depth } = $pos; depth > 0; depth -= 1) {
    if (TAB_OWNERS.has($pos.node(depth).type.name)) {
      return true;
    }
  }
  return false;
};

const indentableBlocks = (state: EditorState, types: Set<string>) => {
  const blocks: { node: ProseMirrorNode; pos: number }[] = [];
  const { from, to } = state.selection;
  state.doc.nodesBetween(from, to, (node, pos) => {
    if (types.has(node.type.name)) {
      if (!insideTabOwner(state, pos + 1)) {
        blocks.push({ node, pos });
      }
      return false;
    }
    return true;
  });
  return blocks;
};

const updateIndent = (
  state: EditorState,
  tr: Transaction,
  options: IndentOptions,
  next: (level: number) => number
) => {
  let changed = false;
  for (const { node, pos } of indentableBlocks(state, new Set(options.types))) {
    const current = toIndentLevel(node.attrs.indent, options.maxLevel);
    const level = clamp(next(current), options.maxLevel);
    if (level !== current) {
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: level });
      changed = true;
    }
  }
  return changed;
};

const canIndentHere = (editor: Editor, types: string[]) =>
  !insideTabOwner(editor.state, editor.state.selection.from) &&
  indentableBlocks(editor.state, new Set(types)).length > 0;

/**
 * Adds an `indent` level to paragraphs and headings, rendered as
 * `data-indent` and `margin-inline-start`, with Tab and Shift+Tab shortcuts.
 */
export const Indent = Extension.create<IndentOptions>({
  addCommands() {
    return {
      indent:
        () =>
        ({ state, tr, dispatch }) => {
          const changed = updateIndent(
            state,
            tr,
            this.options,
            (level) => level + 1
          );
          if (changed && dispatch) {
            dispatch(tr);
          }
          return changed;
        },
      outdent:
        () =>
        ({ state, tr, dispatch }) => {
          const changed = updateIndent(
            state,
            tr,
            this.options,
            (level) => level - 1
          );
          if (changed && dispatch) {
            dispatch(tr);
          }
          return changed;
        },
      setIndent:
        (level) =>
        ({ state, tr, dispatch }) => {
          const changed = updateIndent(state, tr, this.options, () => level);
          if (changed && dispatch) {
            dispatch(tr);
          }
          return changed;
        },
    };
  },

  addGlobalAttributes() {
    return [
      {
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element) =>
              toIndentLevel(element.dataset.indent, this.options.maxLevel),
            renderHTML: (attributes) => {
              const level = toIndentLevel(
                attributes.indent,
                this.options.maxLevel
              );
              if (!level) {
                return {};
              }
              return {
                "data-indent": String(level),
                style: `margin-inline-start: ${level * this.options.step}em;`,
              };
            },
          },
        },
        types: this.options.types,
      },
    ];
  },

  addOptions() {
    return {
      keyboard: true,
      maxLevel: 8,
      step: 2,
      types: ["paragraph", "heading"],
    };
  },

  addProseMirrorPlugins() {
    if (!this.options.keyboard) {
      return [];
    }
    const { editor, options } = this;
    // Esc then Tab leaves the editor, so keyboard users are never trapped.
    let escaped = false;

    return [
      new Plugin({
        key: indentPluginKey,
        props: {
          handleKeyDown: (_view, event) => {
            if (event.key === "Escape") {
              escaped = true;
              return false;
            }
            if (
              event.key !== "Tab" ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey
            ) {
              if (event.key !== "Shift") {
                escaped = false;
              }
              return false;
            }
            if (escaped) {
              escaped = false;
              return false;
            }
            if (!canIndentHere(editor, options.types)) {
              return false;
            }
            if (event.shiftKey) {
              // At level 0 Shift+Tab moves focus back, as it did before.
              return editor.commands.outdent();
            }
            editor.commands.indent();
            return true;
          },
        },
      }),
    ];
  },

  name: "indent",
});
