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

import { useEditable } from "../core/editor-state";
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
  editable: boolean;
  file: UploadFile;
  onRemove: () => void;
  onRetry: () => void;
  progress: number;
  uploadError?: Error;
  uploadIsError: boolean;
  uploadIsPending: boolean;
}

const getUploadStatusMessage = (
  name: string,
  failed: boolean,
  pending: boolean
): string => {
  if (failed) {
    return `Upload failed for ${name}.`;
  }

  if (pending) {
    return `Uploading ${name}.`;
  }

  return "";
};

const UploadCard = ({
  attrs,
  editable,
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

        {editable ? (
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
        ) : null}
      </div>

      {uploadIsError ? null : (
        <div className="space-y-1">
          <Progress
            aria-label={`Uploading ${attrs.name ?? file.name}`}
            className="h-1.5 w-full"
            value={progress}
          />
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

      <div aria-live="polite" className="sr-only" role="status">
        {getUploadStatusMessage(
          attrs.name ?? file.name,
          uploadIsError,
          uploadIsPending
        )}
      </div>
    </div>
  );
};

interface EmptyDropzoneProps {
  accept: string[];
  editable: boolean;
  maxFileSize: number;
  minFileSize: number;
  onCancel: () => void;
  onFiles: (files: UploadFile[]) => void;
}

const EmptyDropzone = ({
  accept,
  editable,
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
      if (!editable) {
        return;
      }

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
    [editable, onFiles, validationOptions]
  );

  const handleDragEnter = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      if (!editable) {
        return;
      }

      event.preventDefault();
      setDragging(true);

      const [file] = [...(event.dataTransfer.files ?? [])];

      setRejected(Boolean(file && validateFile(file, validationOptions)));
    },
    [editable, validationOptions]
  );

  const handleDragOver = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      if (editable) {
        event.preventDefault();
      }
    },
    [editable]
  );

  const handleDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    setRejected(false);
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      if (!editable) {
        return;
      }

      // ProseMirror may already have consumed this drop by inserting file nodes.
      if (event.nativeEvent.defaultPrevented) {
        return;
      }

      event.preventDefault();
      setDragging(false);
      handleFiles(event.dataTransfer.files);
    },
    [editable, handleFiles]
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
        disabled={!editable}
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

      {editable ? (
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
      ) : (
        <p className="text-xs text-muted-foreground">File attachment</p>
      )}
    </div>
  );
};

export const FileView = ({
  editor,
  extension,
  node,
  updateAttributes,
  deleteNode,
}: ReactNodeViewProps<FileAttributes>) => {
  const attrs = node.attrs as FileAttributes;
  const editable = useEditable(editor);
  const options = extension.options as FileOptions;
  const storage = extension.storage as FileStorage;

  const [progress, setProgress] = useState(0);
  const [uploadState, setUploadState] = useState<{
    error?: Error;
    status: "idle" | "pending" | "error";
  }>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);
  const uploadUuid = useRef<string | null>(null);
  const currentUuid = useRef(attrs.uuid);
  currentUuid.current = attrs.uuid;

  const handleFile = useCallback(
    (targetFile: UploadFile) => {
      if (!editable) {
        return;
      }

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
    [editable, options, storage.queue, updateAttributes]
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
      const { uuid } = attrs;
      const active = new AbortController();
      controller.current = active;
      uploadUuid.current = uuid;
      const { signal } = active;

      setProgress(0);
      setUploadState({ status: "pending" });

      const reportProgress = (percent: number) => {
        if (currentUuid.current === uuid && controller.current === active) {
          setProgress(percent);
        }
      };

      const upload = async () => {
        try {
          const value = await options.onSubmit(target, signal, reportProgress);

          if (signal.aborted) {
            return;
          }

          if (uuid && storage.queue.get(uuid) === target) {
            storage.queue.delete(uuid);
          }

          if (currentUuid.current !== uuid) {
            return;
          }

          updateAttributes({ ...value, uuid: null });
          setUploadState({ status: "idle" });
        } catch (error: unknown) {
          if (signal.aborted || currentUuid.current !== uuid) {
            return;
          }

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
  const isEmpty = attrs.id === null || attrs.id.trim().length === 0;

  // A retry keeps the same UUID, so track started uploads by UUID rather than
  // by component lifetime.
  const started = useRef<string | null>(null);
  useEffect(() => {
    if (isEmpty && file && attrs.uuid && started.current !== attrs.uuid) {
      started.current = attrs.uuid;
      uploadMutate(file);
    }
  }, [attrs.uuid, file, isEmpty, uploadMutate]);

  // Abandon an in-flight upload when the node is removed, while tolerating
  // StrictMode's simulated unmount/remount cycle.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      const pending = controller.current;
      const pendingUuid = uploadUuid.current;

      if (!pending) {
        return;
      }

      queueMicrotask(() => {
        if (!mounted.current && controller.current === pending) {
          pending.abort();

          if (pendingUuid && storage.queue.get(pendingUuid)) {
            storage.queue.delete(pendingUuid);
          }

          controller.current = null;
          uploadUuid.current = null;
        }
      });
    };
  }, [storage.queue]);

  const children = useMemo(() => {
    if (file) {
      return (
        <UploadCard
          attrs={attrs}
          editable={editable}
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

    if (isEmpty) {
      return (
        <EmptyDropzone
          accept={options.accept}
          editable={editable}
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
    editable,
    file,
    handleFiles,
    isEmpty,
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
