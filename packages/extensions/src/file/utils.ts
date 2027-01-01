import type { DOMOutputSpec } from "@tiptap/pm/model";

import type { FileAttributes, FileOptions, UploadFile } from "./types";

export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB", "TB"] as const;
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** index;

  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

export const getFileDetails = ({
  mime,
  size,
}: Pick<Partial<FileAttributes>, "mime" | "size">) =>
  [mime, typeof size === "number" ? formatBytes(size) : null]
    .filter(Boolean)
    .join(" · ");

export type FilePreviewKind = "audio" | "image" | "pdf" | "text" | "video";

const TEXT_MIME =
  /^(?:text\/.+|application\/(?:.+\+)?(?:json|xml|yaml|x-yaml|javascript|typescript|sql|toml))$/;
const TEXT_NAME =
  /\.(?:c|cpp|cs|css|csv|go|h|html|ini|java|js|json|jsx|log|md|mdx|php|py|rb|rs|sh|sql|svelte|toml|ts|tsv|tsx|txt|vue|xml|ya?ml)$/i;

export const getPreviewKind = (
  file: Pick<Partial<FileAttributes>, "mime" | "name">
): FilePreviewKind | null => {
  const mime = file.mime?.split(";")[0]?.trim() ?? "";
  const name = file.name ?? "";
  const [type] = mime.split("/");
  if (type === "audio" || type === "image") {
    return type;
  }
  // Browsers report .ts files as MPEG transport streams.
  if (type === "video" && !/\.tsx?$/i.test(name)) {
    return "video";
  }
  if (mime === "application/pdf" || (!mime && /\.pdf$/i.test(name))) {
    return "pdf";
  }
  return TEXT_MIME.test(mime) || TEXT_NAME.test(name) ? "text" : null;
};

const MIN_WIDTH: Record<FilePreviewKind, number> = {
  audio: 240,
  image: 120,
  pdf: 280,
  text: 240,
  video: 200,
};

export const getFileLayout = (
  attrs: FileAttributes,
  url: string | undefined
) => {
  const kind = url && attrs.preview ? getPreviewKind(attrs) : null;
  const fallback = kind === "pdf" || kind === "text" ? "100%" : null;
  return {
    kind,
    minWidth: kind ? MIN_WIDTH[kind] : 0,
    width: kind ? (attrs.width ?? fallback) : null,
  };
};

const SAFE_PROTOCOLS = new Set(["blob:", "http:", "https:"]);

export const safeFileUrl = (url: string | undefined): string | undefined => {
  if (!url) {
    return undefined;
  }
  try {
    const { protocol } = new URL(url, "https://localhost");
    return SAFE_PROTOCOLS.has(protocol) ? url : undefined;
  } catch {
    return undefined;
  }
};

export const isMediaKind = (kind: FilePreviewKind | null) =>
  kind === "audio" || kind === "image" || kind === "video";

export const renderFileContent = (
  attrs: FileAttributes,
  url: string | undefined
): DOMOutputSpec[] => {
  if (!attrs.id) {
    return [];
  }
  const label = attrs.name || attrs.id;
  const { kind } = getFileLayout(attrs, url);
  if (url && kind === "image") {
    return [["img", { alt: label, src: url }]];
  }
  if (url && (kind === "audio" || kind === "video")) {
    return [[kind, { controls: "", preload: "metadata", src: url }]];
  }
  const details = getFileDetails(attrs);
  return [
    url ? ["a", { download: label, href: url }, label] : ["span", {}, label],
    ...(details ? [["span", {}, details] as DOMOutputSpec] : []),
  ];
};

export const fileDataAttributes = (attrs: FileAttributes) => ({
  "data-align": attrs.align,
  "data-id": attrs.id,
  "data-mime": attrs.mime,
  "data-name": attrs.name,
  "data-preview": attrs.preview ? undefined : "false",
  "data-size": attrs.size,
  "data-type": "file",
});

const matchesMime = (pattern: string, mime: string): boolean => {
  if (pattern.endsWith("/*")) {
    return mime.startsWith(pattern.slice(0, -1));
  }

  return pattern === mime;
};

export const validateFile = (
  file: UploadFile,
  options: Pick<FileOptions, "accept" | "maxFileSize" | "minFileSize">
): Error | null => {
  if (
    options.accept.length > 0 &&
    !options.accept.some((pattern) => matchesMime(pattern, file.type))
  ) {
    return new Error(`Unsupported file type: ${file.type || "unknown"}`);
  }

  if (file.size < options.minFileSize) {
    return new Error(`File is smaller than ${options.minFileSize} bytes`);
  }

  if (file.size > options.maxFileSize) {
    return new Error(`File is larger than ${options.maxFileSize} bytes`);
  }

  return null;
};
