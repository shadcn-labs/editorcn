import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";

import type { EmbedAttributes, EmbedOptions } from "./types";
import { EmbedView } from "./view";

export { embedSlashCommandItem } from "./slash-command-item";
export type { EmbedAttributes, EmbedOptions } from "./types";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    embed: {
      setEmbed: (node: EmbedAttributes["node"]) => ReturnType;
    };
  }
}

export const Embed = Node.create<EmbedOptions>({
  addAttributes() {
    return {
      node: {
        default: null,
        isRequired: true,
        parseHTML: (element) => {
          const value = element.dataset.node;

          return value || null;
        },
        renderHTML: ({ node }) => {
          if (!node) {
            return {};
          }

          return { "data-node": node };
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
        (node) =>
        ({ commands }) =>
          commands.insertContent({
            attrs: {
              node,
            },
            type: this.name,
          }),
    };
  },
  addNodeView: () => ReactNodeViewRenderer(EmbedView),
  addOptions() {
    return {
      HTMLAttributes: {},
      // Supported kinds: audio, image, video and YouTube.
    };
  },
  atom: true,
  group: "block",
  name: "embed",
  parseHTML() {
    return [
      {
        tag: 'div[data-type="embed"]',
      },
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
