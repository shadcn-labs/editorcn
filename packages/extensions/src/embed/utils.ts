import type { DOMOutputSpec } from "@tiptap/pm/model";

import type { EmbedAttributes, EmbedKind } from "./types";

const YOUTUBE_PATTERNS = [
  /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
  /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  /(?:youtube(?:-nocookie)?\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
];

const EXTENSIONS: Record<Exclude<EmbedKind, "youtube">, RegExp> = {
  audio: /\.(?:mp3|wav|ogg|oga|m4a|aac|flac|opus)$/i,
  image: /\.(?:png|jpe?g|gif|webp|avif|svg|bmp)$/i,
  video: /\.(?:mp4|webm|ogv|mov|m4v)$/i,
};

export const getYouTubeId = (url: string): string | null => {
  for (const pattern of YOUTUBE_PATTERNS) {
    const id = url.match(pattern)?.[1];
    if (id) {
      return id;
    }
  }
  return null;
};

export const parseEmbedUrl = (value: string): string | null => {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
};

export const detectEmbedKind = (url: string): EmbedKind | null => {
  if (getYouTubeId(url)) {
    return "youtube";
  }
  const { pathname } = new URL(url);
  for (const [kind, pattern] of Object.entries(EXTENSIONS)) {
    if (pattern.test(pathname)) {
      return kind as EmbedKind;
    }
  }
  return null;
};

export const renderEmbedMedia = ({
  node,
  uri,
}: Pick<EmbedAttributes, "node" | "uri">): DOMOutputSpec | null => {
  const src = uri ? parseEmbedUrl(uri) : null;
  if (!src) {
    return null;
  }
  switch (node) {
    case "audio": {
      return ["audio", { controls: "", preload: "metadata", src }];
    }
    case "image": {
      return ["img", { alt: "", src }];
    }
    case "video": {
      return ["video", { controls: "", preload: "metadata", src }];
    }
    case "youtube": {
      const id = getYouTubeId(src);
      return id
        ? [
            "iframe",
            {
              allow:
                "accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture",
              src: `https://www.youtube-nocookie.com/embed/${id}`,
              title: "YouTube video",
            },
          ]
        : null;
    }
    default: {
      return null;
    }
  }
};
