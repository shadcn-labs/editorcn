import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";

import { parseEmbedMarkdown, renderEmbedMarkdown } from "./markdown";
import type { EmbedAttributes, EmbedOptions } from "./types";
import { renderEmbedMedia } from "./utils";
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
  markdownTokenizer: {
    level: "block",
    name: "embed",
    start: (src: string) => src.indexOf('<div data-type="embed"'),
    tokenize: (src: string) => {
      const match = parseEmbedMarkdown(src);
      return match ? { ...match, type: "embed" } : undefined;
    },
  },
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
  parseMarkdown: (token, helpers) =>
    helpers.createNode("embed", token.attrs as Record<string, unknown>),
  renderHTML({ HTMLAttributes, node }) {
    const attrs = node.attrs as EmbedAttributes;
    const width =
      typeof attrs.width === "number" ? `width: ${attrs.width}px` : undefined;
    const media = renderEmbedMedia(attrs);
    const wrapper = mergeAttributes(
      this.options.HTMLAttributes,
      HTMLAttributes,
      { "data-type": "embed", style: width }
    );
    return media ? ["div", wrapper, media] : ["div", wrapper];
  },
  renderMarkdown: (node) =>
    renderEmbedMarkdown(node.attrs as Partial<EmbedAttributes>),
});
