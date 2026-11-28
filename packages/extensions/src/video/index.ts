import { mergeAttributes, Node } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";

import { VideoView } from "./view";

export { VideoPreview } from "./preview";
export { videoSlashCommandItem } from "./slash-command-item";
export type { VideoAttributes } from "./types";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    video: {
      setVideo: (src: string) => ReturnType;
    };
  }
}

export const Video = Node.create({
  addAttributes() {
    return {
      autoplay: {
        default: false,
        parseHTML: (element) => element.dataset.autoplay === "true",
        renderHTML: ({ autoplay }) => ({ "data-autoplay": autoplay }),
      },
      controls: {
        default: true,
        parseHTML: (element) => {
          const value = element.dataset.controls;

          return value === undefined ? undefined : value === "true";
        },
        renderHTML: ({ controls }) => ({ "data-controls": controls }),
      },
      crossOrigin: {
        default: null,
        parseHTML: (element) => element.dataset.crossorigin || null,
        renderHTML: ({ crossOrigin }) =>
          crossOrigin ? { "data-crossorigin": crossOrigin } : {},
      },
      loop: {
        default: false,
        parseHTML: (element) => element.dataset.loop === "true",
        renderHTML: ({ loop }) => ({ "data-loop": loop }),
      },
      muted: {
        default: false,
        parseHTML: (element) => element.dataset.muted === "true",
        renderHTML: ({ muted }) => ({ "data-muted": muted }),
      },
      playsinline: {
        default: false,
        parseHTML: (element) => element.dataset.playsinline === "true",
        renderHTML: ({ playsinline }) => ({
          "data-playsinline": playsinline,
        }),
      },
      poster: {
        default: null,
        parseHTML: (element) => element.dataset.poster || null,
        renderHTML: ({ poster }) => (poster ? { "data-poster": poster } : {}),
      },
      preload: {
        default: "metadata",
        parseHTML: (element) => element.dataset.preload || "metadata",
        renderHTML: ({ preload }) => ({ "data-preload": preload }),
      },
      src: {
        default: null,
        parseHTML: (element) => element.dataset.src || null,
        renderHTML: ({ src }) => (src ? { "data-src": src } : {}),
      },
    };
  },
  addCommands() {
    return {
      setVideo:
        (src) =>
        ({ commands }) =>
          commands.insertContent({
            attrs: { src },
            type: this.name,
          }),
    };
  },
  addNodeView: () => ReactNodeViewRenderer(VideoView),
  atom: true,
  group: "block",
  name: "video",
  parseHTML() {
    return [
      {
        tag: 'div[data-type="video"]',
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "video",
      }),
    ];
  },
});
