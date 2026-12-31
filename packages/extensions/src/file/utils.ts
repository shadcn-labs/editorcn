import type { FileAttributes, FileOptions, UploadFile } from "./types";

export type FileMediaKind = "audio" | "image" | "video";

export const getMediaKind = (
  mime: string | null | undefined
): FileMediaKind | null => {
  const [type] = (mime ?? "").split("/");
  return type === "audio" || type === "image" || type === "video" ? type : null;
};

export const fileDataAttributes = (attrs: FileAttributes) => ({
  "data-align": attrs.align,
  "data-id": attrs.id,
  "data-mime": attrs.mime,
  "data-name": attrs.name,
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
