import type { ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import {
  AlertCircleIcon,
  FileIcon,
  RotateCwIcon,
  UploadCloudIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";

import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { cn } from "../ui/utils";
import { FilePreview } from "./preview";
import type {
  FileAttributes,
  FileOptions,
  FileStorage,
  UploadFile,
} from "./types";
import { formatBytes, validateFile } from "./utils";

interface UploadCardProps {
  attrs: FileAttributes;
  file: UploadFile;
  onRemove: () => void;
  onRetry: () => void;
  progress: number;
  uploadError?: Error;
  uploadIsError: boolean;
  uploadIsPending: boolean;
}

const UploadCard = ({
  attrs,
  file,
  onRemove,
  onRetry,
  progress,
  uploadError,
  uploadIsError,
  uploadIsPending,
}: UploadCardProps) => {
  const size = attrs.size ?? file.size;

  return (
    <div
      className={cn(
        "relative flex flex-col gap-3 rounded-xl border p-4 shadow-xs transition-all",
        uploadIsError
          ? "border-destructive/40 bg-destructive/5"
          : "border-border bg-card"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-lg",
              uploadIsError
                ? "bg-destructive/10 text-destructive"
                : "bg-muted text-foreground"
            )}
          >
            {uploadIsError ? (
              <AlertCircleIcon className="size-5" />
            ) : (
              <FileIcon className="size-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm leading-none font-medium text-foreground">
              {attrs.name ?? file.name}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatBytes(size)}
              {uploadIsPending &&
                !uploadIsError &&
                ` • ${Math.round(progress)}%`}
              {uploadIsError && " • Upload failed"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {uploadIsError ? (
            <Button
              className="gap-1.5"
              onClick={onRetry}
              size="default"
              type="button"
            >
              <RotateCwIcon className="size-3.5" />
              Try again
            </Button>
          ) : null}

          <Button
            className={
              uploadIsError
                ? "text-destructive hover:bg-destructive/10"
                : "text-muted-foreground hover:text-foreground"
            }
            onClick={onRemove}
            size="default"
            type="button"
          >
            {uploadIsError ? "Remove" : "Cancel"}
          </Button>
        </div>
      </div>

      {uploadIsError ? null : (
        <div className="space-y-1">
          <Progress className="h-1.5 w-full" value={progress} />
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>Uploading file...</span>
            <span className="font-medium tabular-nums">
              {Math.round(progress)}%
            </span>
          </div>
        </div>
      )}

      {uploadIsError && uploadError instanceof Error ? (
        <p className="text-xs text-destructive">
          {uploadError.message || "An error occurred while uploading the file."}
        </p>
      ) : null}
    </div>
  );
};

interface EmptyDropzoneProps {
  accept: string[];
  maxFileSize: number;
  minFileSize: number;
  onCancel: () => void;
  onFiles: (files: UploadFile[]) => void;
}

const EmptyDropzone = ({
  accept,
  maxFileSize,
  minFileSize,
  onCancel,
  onFiles,
}: EmptyDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState(false);

  const validationOptions = useMemo(
    () => ({ accept, maxFileSize, minFileSize }),
    [accept, maxFileSize, minFileSize]
  );

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const [file] = [...(files ?? [])];

      if (!file) {
        return;
      }

      const error = validateFile(file, validationOptions);

      if (error) {
        setRejected(true);

        return;
      }

      setRejected(false);
      onFiles([file]);
    },
    [onFiles, validationOptions]
  );

  const handleDragEnter = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragging(true);

      const [file] = [...(event.dataTransfer.files ?? [])];

      setRejected(Boolean(file && validateFile(file, validationOptions)));
    },
    [validationOptions]
  );

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);

  const handleDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    setRejected(false);
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDragging(false);
      handleFiles(event.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      handleFiles(event.target.files);
      event.target.value = "";
    },
    [handleFiles]
  );

  let label = "Drag and drop the file here, or click to select";

  if (rejected) {
    label = "File type or size not supported";
  } else if (dragging) {
    label = "Drop the file to start uploading";
  }

  return (
    <div
      className={cn(
        "group relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-all select-none",
        "border-muted-foreground/25 bg-muted/15 hover:border-primary/50 hover:bg-muted/30",
        dragging &&
          !rejected &&
          "border-primary bg-primary/5 ring-4 ring-primary/10",
        rejected &&
          "border-destructive bg-destructive/5 ring-4 ring-destructive/10"
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        accept={accept.join(",")}
        className="sr-only"
        onChange={handleChange}
        ref={inputRef}
        type="file"
      />

      <div
        className={cn(
          "flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all duration-200",
          "group-hover:scale-105 group-hover:bg-primary/10 group-hover:text-primary",
          dragging && !rejected && "scale-110 bg-primary/10 text-primary",
          rejected && "bg-destructive/10 text-destructive"
        )}
      >
        {rejected ? (
          <AlertCircleIcon className="size-6" />
        ) : (
          <UploadCloudIcon className="size-6" />
        )}
      </div>

      <div className="flex flex-col gap-1 text-balance">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">
          {Number.isFinite(maxFileSize) && maxFileSize > 0
            ? `Maximum size: ${formatBytes(maxFileSize)}`
            : "Supports documents, images, and other media files"}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button
          onClick={() => inputRef.current?.click()}
          size="default"
          type="button"
        >
          Select file
        </Button>

        <Button
          className="text-muted-foreground hover:text-destructive"
          onClick={onCancel}
          size="default"
          type="button"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export const FileView = ({
  extension,
  node,
  updateAttributes,
  deleteNode,
}: ReactNodeViewProps<FileAttributes>) => {
  const attrs = node.attrs as FileAttributes;
  const options = extension.options as FileOptions;
  const storage = extension.storage as FileStorage;

  const [progress, setProgress] = useState(0);
  const [uploadState, setUploadState] = useState<{
    error?: Error;
    status: "idle" | "pending" | "error";
  }>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  const handleFile = useCallback(
    (targetFile: UploadFile) => {
      const error = validateFile(targetFile, {
        accept: options.accept,
        maxFileSize: options.maxFileSize,
        minFileSize: options.minFileSize,
      });

      if (error) {
        options.onError(targetFile, error);

        return;
      }

      const uuid = crypto.randomUUID();

      storage.queue.set(uuid, targetFile);
      updateAttributes({
        name: targetFile.name,
        size: targetFile.size,
        type: targetFile.type,
        uuid,
      });
    },
    [options, storage.queue, updateAttributes]
  );

  const handleFiles = useCallback(
    (files: UploadFile[]) => {
      const [file] = files;

      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const uploadMutate = useCallback(
    (target: UploadFile) => {
      controller.current = new AbortController();
      const { signal } = controller.current;

      setProgress(0);
      setUploadState({ status: "pending" });

      const upload = async () => {
        try {
          const value = await options.onSubmit(target, signal, setProgress);

          if (attrs.uuid) {
            storage.queue.delete(attrs.uuid);
          }

          updateAttributes({ ...value, uuid: null });
          setUploadState({ status: "idle" });
        } catch (error: unknown) {
          options.onError(target, error as Error);
          setUploadState({ error: error as Error, status: "error" });
        }
      };

      void upload();
    },
    [attrs.uuid, options, storage.queue, updateAttributes]
  );

  const uploadIsError = uploadState.status === "error";
  const uploadIsPending = uploadState.status === "pending";

  const remove = useCallback(() => {
    controller.current?.abort();

    if (attrs.uuid) {
      storage.queue.delete(attrs.uuid);
    }

    deleteNode();
  }, [attrs.uuid, deleteNode, storage.queue]);

  const file = attrs.uuid === null ? undefined : storage.queue.get(attrs.uuid);

  const started = useRef(false);
  useEffect(() => {
    if (attrs.id === null && file && !started.current) {
      started.current = true;
      uploadMutate(file);
    }
  }, [attrs.id, file, uploadMutate]);

  const children = useMemo(() => {
    if (file) {
      return (
        <UploadCard
          attrs={attrs}
          file={file}
          onRemove={remove}
          onRetry={() => uploadMutate(file)}
          progress={progress}
          uploadError={uploadState.error}
          uploadIsError={uploadIsError}
          uploadIsPending={uploadIsPending}
        />
      );
    }

    if (attrs.id === null || attrs.id.trim().length === 0) {
      return (
        <EmptyDropzone
          accept={options.accept}
          maxFileSize={options.maxFileSize}
          minFileSize={options.minFileSize}
          onCancel={remove}
          onFiles={handleFiles}
        />
      );
    }

    return <FilePreview {...attrs} getUrl={options.getUrl(attrs)} />;
  }, [
    attrs,
    file,
    handleFiles,
    options,
    progress,
    remove,
    uploadIsError,
    uploadIsPending,
    uploadMutate,
    uploadState.error,
  ]);

  return (
    <NodeViewWrapper
      data-id={attrs.id}
      data-mime={attrs.type}
      data-name={attrs.name}
      data-size={attrs.size}
      data-type="file"
    >
      <div className="p-px">{children}</div>
    </NodeViewWrapper>
  );
};
