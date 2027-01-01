import type { FileAttributes } from "./types";

const FILE_LINE = /^ {0,3}<div data-type="file"([^>]*)><\/div>[ \t]*(?:\n|$)/;
const ATTRIBUTE = /data-(id|name|size|mime|width|align|preview)="([^"]*)"/g;

const escapeAttribute = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const unescapeAttribute = (value: string) =>
  value
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");

export const parseWidth = (value: string | undefined) => {
  if (!value) {
    return null;
  }
  const pixels = Number(value);
  return Number.isFinite(pixels) ? pixels : value;
};

export const renderFileMarkdown = (attrs: Partial<FileAttributes>) => {
  const { align, id, mime, name, preview, size, width } = attrs;
  const data = Object.entries({
    align: align === "left" ? null : align,
    id,
    mime,
    name,
    preview: preview === false ? false : null,
    size,
    width,
  })
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([key, value]) => ` data-${key}="${escapeAttribute(String(value))}"`)
    .join("");
  return `<div data-type="file"${data}></div>`;
};

export const parseFileMarkdown = (src: string) => {
  const match = FILE_LINE.exec(src);
  if (!match) {
    return null;
  }
  const attrs: Record<string, unknown> = {};
  for (const [, key = "", value = ""] of (match[1] ?? "").matchAll(ATTRIBUTE)) {
    const text = unescapeAttribute(value);
    if (key === "size") {
      attrs.size = Number(text);
    } else if (key === "preview") {
      attrs.preview = text !== "false";
    } else {
      attrs[key] = key === "width" ? parseWidth(text) : text;
    }
  }
  return { attrs, raw: match[0] };
};
