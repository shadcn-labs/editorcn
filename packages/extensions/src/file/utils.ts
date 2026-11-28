import type { FileOptions, UploadFile } from "./types";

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
