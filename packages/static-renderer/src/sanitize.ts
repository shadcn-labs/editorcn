import { FilterXSS } from "xss";

const EMBED_HOSTS = new Set([
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "youtube-nocookie.com",
  "player.vimeo.com",
  "platform.twitter.com",
]);

const RASTER_DATA_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp|avif)[;,]/i;
const DATA_URL = /^data:/i;

const toCodePoint = (code: number) =>
  code <= 1_114_111 ? String.fromCodePoint(code) : "";

const decodeUrl = (value: string) =>
  [
    ...value
      .replaceAll(/&#x([0-9a-f]+);?/gi, (_, hex: string) =>
        toCodePoint(Number.parseInt(hex, 16))
      )
      .replaceAll(/&#(\d+);?/g, (_, dec: string) => toCodePoint(Number(dec)))
      .replaceAll(/&colon;/gi, ":"),
  ]
    .filter((char) => (char.codePointAt(0) ?? 0) > 0x20)
    .join("");

const isEmbedUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && EMBED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
};

const EMBED_ATTRS = [
  "data-type",
  "data-src",
  "data-tweet-id",
  "data-width",
  "data-height",
  "data-align",
  "data-youtube-video",
  "data-node",
  "data-uri",
];

const FILE_ATTRS = [
  "data-id",
  "data-name",
  "data-size",
  "data-mime",
  "data-preview",
];

const TASK_LIST_CLASS = "rte-task-list";

const filter = new FilterXSS({
  css: {
    whiteList: {
      "background-color": true,
      color: true,
      "font-family": true,
      "font-size": true,
      "line-height": true,
      "min-width": true,
      "text-align": true,
      width: true,
    },
  },
  onTagAttr: (tag, name, value) => {
    // Preserve generated outline targets without exposing arbitrary DOM ids.
    if (
      /^h[1-6]$/.test(tag) &&
      name === "id" &&
      /^toc-[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value)
    ) {
      return `id="${value}"`;
    }
    // Task lists from the toolbar editor carry `class="rte-task-list"`, which
    // the document preset styles. Keep that class and drop any other.
    if (tag === "ul" && name === "class") {
      return value.split(/\s+/).includes(TASK_LIST_CLASS)
        ? `class="${TASK_LIST_CLASS}"`
        : "";
    }
    if (tag === "iframe" && name === "src") {
      return isEmbedUrl(value) ? undefined : "";
    }
    if (name !== "src" && name !== "href") {
      return;
    }
    const url = decodeUrl(value);
    if (DATA_URL.test(url)) {
      const allowed =
        tag === "img" && name === "src" && RASTER_DATA_IMAGE.test(url);
      return allowed ? undefined : "";
    }
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style"],
  whiteList: {
    a: ["href", "target", "rel", "download"],
    audio: ["src", "controls", "preload"],
    blockquote: [],
    br: [],
    code: ["class"],
    col: ["span", "style"],
    colgroup: [],
    details: ["open"],
    div: [
      "data-type",
      ...EMBED_ATTRS,
      ...FILE_ATTRS,
      "data-variant",
      "data-emoji",
      "style",
    ],
    em: [],
    h1: ["style"],
    h2: ["style"],
    h3: ["style"],
    h4: ["style"],
    h5: ["style"],
    h6: ["style"],
    hr: [],
    iframe: ["src", "width", "height", "title", "allow", "allowfullscreen"],
    img: ["src", "alt", "title", "width", "height", "style"],
    input: ["type", "checked", "disabled"],
    label: [],
    li: ["data-type", "data-checked"],
    mark: ["data-color", "style"],
    ol: ["start", "type"],
    p: ["style"],
    pre: ["data-caption", "data-wrap"],
    s: [],
    span: [
      "style",
      "data-type",
      "data-id",
      "data-label",
      "data-mention-suggestion-char",
    ],
    strong: [],
    sub: [],
    summary: [],
    sup: [],
    table: ["style"],
    tbody: [],
    td: ["colspan", "rowspan", "colwidth", "style"],
    tfoot: [],
    th: ["colspan", "rowspan", "colwidth", "style"],
    thead: [],
    tr: [],
    u: [],
    ul: ["data-type", "class"],
    video: ["src", "controls", "preload", "poster"],
  },
});

export const sanitizeHtml = (html: string) => filter.process(html);
