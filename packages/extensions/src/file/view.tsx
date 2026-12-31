"use client";

import type { ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import {
  AlertCircleIcon,
  FileIcon,
  RotateCwIcon,
  UploadCloudIcon,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ChangeEvent, DragEvent } from "react";

import { useEditable } from "../core/editor-state";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { cn } from "../ui/utils";
import { FileBlock } from "./block";
import type {
  FileAttributes,
  FileOptions,
  FileStorage,
  UploadFile,
} from "./types";
import { fileDataAttributes, formatBytes, validateFile } from "./utils";

interface UploadCardProps {
  editable: boolean;
  file: UploadFile;
  onRemove: () => void;
  onRetry: () => void;
  progress: number;
  replacing: boolean;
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
  editable,
  file,
  onRemove,
  onRetry,
  progress,
  replacing,
  uploadError,
  uploadIsError,
  uploadIsPending,
}: UploadCardProps) => (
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
            {file.name}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatBytes(file.size)}
            {uploadIsPending && !uploadIsError && ` • ${Math.round(progress)}%`}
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
            {uploadIsError && !replacing ? "Remove" : "Cancel"}
          </Button>
        </div>
      ) : null}
    </div>

    {uploadIsError ? null : (
      <div className="space-y-1">
        <Progress
          aria-label={`Uploading ${file.name}`}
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
      {getUploadStatusMessage(file.name, uploadIsError, uploadIsPending)}
    </div>
  </div>
);

interface EmptyDropzoneProps {
  accept: string[];
  maxFileSize: number;
  minFileSize: number;
  onCancel: () => void;
  onError: FileOptions["onError"];
  onFiles: (files: UploadFile[]) => void;
}

const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
  if (event.dataTransfer.types.includes("Files")) {
    event.preventDefault();
  }
};

const EmptyDropzone = ({
  accept,
  maxFileSize,
  minFileSize,
  onCancel,
  onError,
  onFiles,
}: EmptyDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState(false);

  const handleFiles = useCallback(
    (files: UploadFile[]) => {
      if (files.length === 0) {
        return;
      }

      const valid: UploadFile[] = [];

      for (const file of files) {
        const error = validateFile(file, { accept, maxFileSize, minFileSize });

        if (error) {
          onError(file, error);
        } else {
          valid.push(file);
        }
      }

      setRejected(valid.length === 0);

      if (valid.length > 0) {
        onFiles(valid);
      }
    },
    [accept, maxFileSize, minFileSize, onError, onFiles]
  );

  // React's delegated handler runs after ProseMirror's drop handler, which
  // would insert a second block instead of filling this one.
  useEffect(() => {
    const zone = zoneRef.current;

    if (!zone) {
      return;
    }

    const handleDrop = (event: globalThis.DragEvent) => {
      setDragging(false);

      const files = [...(event.dataTransfer?.files ?? [])];

      if (files.length > 0) {
        event.preventDefault();
        event.stopPropagation();
        handleFiles(files);
      }
    };

    zone.addEventListener("drop", handleDrop);

    return () => zone.removeEventListener("drop", handleDrop);
  }, [handleFiles]);

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      setDragging(true);
      setRejected(false);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Element | null)) {
      setDragging(false);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    handleFiles(files);
  };

  let label = "Drag and drop a file here, or select one";

  if (rejected) {
    label = "File type or size not supported";
  } else if (dragging) {
    label = "Drop the file to start uploading";
  }

  return (
    <div
      className={cn(
        "group relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-all select-none",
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
      ref={zoneRef}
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
        <Button onClick={() => inputRef.current?.click()}>Select file</Button>
        <Button
          className="text-muted-foreground hover:text-destructive"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export const FileView = (props: ReactNodeViewProps) => {
  const { deleteNode, editor, extension, getPos, node, updateAttributes } =
    props;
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

  useLayoutEffect(() => {
    currentUuid.current = attrs.uuid;
  }, [attrs.uuid]);

  const isEmpty = attrs.id === null || attrs.id.trim().length === 0;

  const queueFile = useCallback(
    (target: UploadFile): Error | null => {
      if (!editor.isEditable) {
        return null;
      }

      const error = validateFile(target, options);

      if (error) {
        options.onError(target, error);

        return error;
      }

      const uuid = crypto.randomUUID();

      storage.queue.set(uuid, target);
      updateAttributes(
        isEmpty
          ? {
              mime: target.type,
              name: target.name,
              size: target.size,
              uuid,
            }
          : { uuid }
      );

      return null;
    },
    [editor, isEmpty, options, storage.queue, updateAttributes]
  );

  const handleFiles = useCallback(
    ([first, ...rest]: UploadFile[]) => {
      if (!first || queueFile(first)) {
        return;
      }

      const pos = getPos();

      if (typeof pos !== "number") {
        return;
      }

      for (const [index, file] of rest.entries()) {
        editor.commands.insertFile(file, pos + index + 1);
      }
    },
    [editor, getPos, queueFile]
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

    if (isEmpty) {
      deleteNode();
    } else {
      setUploadState({ status: "idle" });
      updateAttributes({ uuid: null });
    }
  }, [attrs.uuid, deleteNode, isEmpty, storage.queue, updateAttributes]);

  const file = attrs.uuid === null ? undefined : storage.queue.get(attrs.uuid);

  // A retry keeps the same UUID, so track started uploads by UUID rather than
  // by component lifetime.
  const started = useRef<string | null>(null);
  useEffect(() => {
    if (file && attrs.uuid && started.current !== attrs.uuid) {
      started.current = attrs.uuid;
      uploadMutate(file);
    }
  }, [attrs.uuid, file, uploadMutate]);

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

  if (file) {
    return (
      <NodeViewWrapper {...fileDataAttributes(attrs)}>
        <div className="p-px">
          <UploadCard
            editable={editable}
            file={file}
            onRemove={remove}
            onRetry={() => uploadMutate(file)}
            progress={progress}
            replacing={!isEmpty}
            uploadError={uploadState.error}
            uploadIsError={uploadIsError}
            uploadIsPending={uploadIsPending}
          />
        </div>
      </NodeViewWrapper>
    );
  }

  if (!isEmpty) {
    return <FileBlock {...props} editable={editable} onReplace={queueFile} />;
  }

  return editable ? (
    <NodeViewWrapper {...fileDataAttributes(attrs)}>
      <div className="p-px">
        <EmptyDropzone
          accept={options.accept}
          maxFileSize={options.maxFileSize}
          minFileSize={options.minFileSize}
          onCancel={remove}
          onError={options.onError}
          onFiles={handleFiles}
        />
      </div>
    </NodeViewWrapper>
  ) : null;
};
