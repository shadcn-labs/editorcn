"use client";

import { FileTextIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { formatBytes } from "./utils";

const MAX_TEXT_BYTES = 50_000;

interface DocumentSource {
  owned?: boolean;
  src?: string;
  text?: string;
  truncated?: boolean;
}

const loadDocument = async (
  url: string,
  kind: "pdf" | "text",
  signal: AbortSignal
): Promise<DocumentSource> => {
  if (kind === "pdf" && navigator.pdfViewerEnabled === false) {
    throw new Error("This browser has no PDF viewer");
  }
  const target = new URL(url, window.location.href);
  try {
    const response = await fetch(target, { signal });
    if (!response.ok) {
      throw new Error(`Preview failed with status ${response.status}`);
    }
    const blob = await response.blob();
    if (kind === "text") {
      return {
        text: await blob.slice(0, MAX_TEXT_BYTES).text(),
        truncated: blob.size > MAX_TEXT_BYTES,
      };
    }
    const head = await blob.slice(0, 1024).text();
    if (!head.includes("%PDF-")) {
      throw new Error("Not a PDF file");
    }
    // Retyping keeps an HTML file served from this origin from running here.
    return {
      owned: true,
      src: URL.createObjectURL(new Blob([blob], { type: "application/pdf" })),
    };
  } catch (error: unknown) {
    const isRemote =
      target.protocol.startsWith("http") &&
      target.origin !== window.location.origin;
    // Storage without CORS headers can't be fetched, but it can be framed.
    if (
      kind === "pdf" &&
      isRemote &&
      error instanceof TypeError &&
      !signal.aborted
    ) {
      return { src: target.href };
    }
    throw error;
  }
};

export interface DocumentPreviewProps {
  fallback: ReactNode;
  kind: "pdf" | "text";
  label: string;
  size: number | null | undefined;
  url: string;
}

export const DocumentPreview = ({
  fallback,
  kind,
  label,
  size,
  url,
}: DocumentPreviewProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState<DocumentSource | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return;
    }
    const controller = new AbortController();
    let owned: string | undefined;

    const load = async () => {
      try {
        const next = await loadDocument(url, kind, controller.signal);
        if (next.owned) {
          owned = next.src;
        }
        if (controller.signal.aborted) {
          if (owned) {
            URL.revokeObjectURL(owned);
          }
          return;
        }
        setSource(next);
      } catch {
        if (!controller.signal.aborted) {
          setFailed(true);
        }
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(frame);

    return () => {
      observer.disconnect();
      controller.abort();
      if (owned) {
        URL.revokeObjectURL(owned);
      }
    };
  }, [kind, url]);

  if (failed) {
    return fallback;
  }

  return (
    <div
      className="w-full overflow-hidden rounded-xl border bg-card text-card-foreground"
      ref={frameRef}
    >
      <div className="flex items-center gap-2 border-b px-3 py-2 text-xs">
        <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
        {typeof size === "number" ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {formatBytes(size)}
          </span>
        ) : null}
      </div>
      {kind === "pdf" ? (
        <div className="h-120 bg-muted">
          {source?.src ? (
            <iframe
              className="block size-full border-0"
              src={`${source.src}#navpanes=0&view=FitH`}
              title={label}
            />
          ) : null}
        </div>
      ) : (
        <div className="max-h-80 min-h-16 overflow-auto p-3 font-mono text-xs leading-relaxed wrap-break-word whitespace-pre-wrap">
          {source?.text}
          {source?.truncated ? (
            <span className="mt-2 block text-muted-foreground">
              Only the first {formatBytes(MAX_TEXT_BYTES)} are shown.
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
};
