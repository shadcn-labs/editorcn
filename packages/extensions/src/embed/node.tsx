import { mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer, Node as _Node } from "@tiptap/react";

import { NodeView } from "./node-view";
import type { EmbedAttributes } from "./types";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    embed: {
      setEmbed: (type: EmbedAttributes["type"]) => ReturnType;
    };
  }
}

export const Node = _Node.create({
  addAttributes() {
    return {
      type: {
        default: null,
        isRequired: true,
        parseHTML: (element) => {
          const value = element.getAttribute("data-node");

          return value || null;
        },
        renderHTML: ({ type }) => {
          if (!type) {
            return {};
          }

          return { "data-node": type };
        },
      },
      uri: {
        default: null,
        parseHTML: (element) => {
          const value = element.dataset.uri;

          return value || null;
        },
        renderHTML: ({ uri }) => {
          if (!uri) {
            return {};
          }

          return { "data-uri": uri };
        },
      },
    };
  },
  addCommands() {
    return {
      setEmbed:
        (type) =>
        ({ commands }) =>
          commands.insertContent({
            attrs: {
              type,
            },
            type: this.name,
          }),
    };
  },
  addNodeView: () => ReactNodeViewRenderer(NodeView),
  addOptions() {
    return {
      HTMLAttributes: {},
      // TODO: types: ['audio', 'image', 'video', 'youtube']
    };
  },
  atom: true,
  group: "block",
  name: "embed",
  parseHTML() {
    return [
      {
        tag: 'div[data-type="media-placeholder"]',
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        "data-type": "embed",
      }),
    ];
  },
});
