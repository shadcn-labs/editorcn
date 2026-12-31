import type { EmbedAttributes } from "./types";

const EMBED_LINE = /^ {0,3}<div data-type="embed"([^>]*)><\/div>[ \t]*(?:\n|$)/;
const ATTRIBUTE = /data-(node|uri|width|align)="([^"]*)"/g;

const escapeAttribute = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

const unescapeAttribute = (value: string) =>
  value.replaceAll("&quot;", '"').replaceAll("&amp;", "&");

export const renderEmbedMarkdown = (attrs: Partial<EmbedAttributes>) => {
  const parts = [
    attrs.node && ["node", attrs.node],
    attrs.uri && ["uri", attrs.uri],
    attrs.width && attrs.width !== "100%" && ["width", String(attrs.width)],
    attrs.align && attrs.align !== "center" && ["align", attrs.align],
  ].filter(Boolean) as [string, string][];
  const data = parts
    .map(([key, value]) => ` data-${key}="${escapeAttribute(value)}"`)
    .join("");
  return `<div data-type="embed"${data}></div>`;
};

export const parseEmbedMarkdown = (src: string) => {
  const match = EMBED_LINE.exec(src);
  if (!match) {
    return null;
  }
  const attrs: Record<string, unknown> = {};
  for (const [, key = "", value = ""] of (match[1] ?? "").matchAll(ATTRIBUTE)) {
    const text = unescapeAttribute(value);
    const pixels = Number(text);
    attrs[key] = key === "width" && Number.isFinite(pixels) ? pixels : text;
  }
  return { attrs, raw: match[0] };
};
