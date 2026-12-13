import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";

import type { EmbedAttributes, EmbedOptions } from "./types";
import { EmbedView } from "./view";

export { embedSlashCommandItem } from "./slash-command-item";
export type {
  EmbedAlign,
  EmbedAttributes,
  EmbedKind,
  EmbedOptions,
} from "./types";
export { detectEmbedKind, getYouTubeId, parseEmbedUrl } from "./utils";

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
      align: {
        default: "center",
        parseHTML: (element) => element.dataset.align || "center",
        renderHTML: ({ align }) =>
          align && align !== "center" ? { "data-align": align } : {},
      },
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
      width: {
        default: "100%",
        parseHTML: (element) => {
          const value = element.dataset.width;
          if (!value) {
            return "100%";
          }
          const pixels = Number(value);
          return Number.isFinite(pixels) ? pixels : value;
        },
        renderHTML: ({ width }) =>
          width && width !== "100%" ? { "data-width": String(width) } : {},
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
