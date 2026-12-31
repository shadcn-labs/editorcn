/** The browser File object passed to the upload callback. */
export type UploadFile = File;

export type FileAlign = "left" | "center" | "right";

export interface FileAttributes {
  align: FileAlign;
  id: string | null;
  name: string | null;
  size: number | null;
  mime: string | null;
  /** Shows supported files in place. `false` shows the compact card. */
  preview: boolean;
  uuid: string | null;
  width: number | string | null;
}

export interface FileOptions {
  HTMLAttributes: Record<string, unknown>;
  /** MIME types accepted by the picker and drop handler (`image/*` works). */
  accept: string[];
  getUrl: (file: FileAttributes) => string | undefined;
  /**
   * in bytes
   */
  maxFileSize: number;
  minFileSize: number;
  onError: (file: UploadFile, error: Error) => void;
  onSubmit: (
    file: UploadFile,
    signal: AbortSignal,
    /**
     * from 0 to 100
     */
    onProgress: (percent: number) => void
  ) => Promise<Pick<FileAttributes, "id" | "mime" | "name" | "size">>;
}

export interface FileStorage {
  /** Files waiting for (or in) upload, keyed by the node's `uuid` attribute. */
  queue: Map<string, UploadFile>;
}
