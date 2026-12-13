"use client";

import { useEffect, useRef, useState } from "react";

import { useToolbar } from "../core/context";
import { cn } from "../ui/utils";
import { cache, renderCached, useMermaidTheme } from "./render";

const RENDER_DELAY = 300;

interface RenderState {
  error?: string;
  key: string;
  svg?: string;
}

export interface MermaidPreviewProps {
  className?: string;
  value: string | null;
}

export const MermaidPreview = ({ className, value }: MermaidPreviewProps) => {
  const source = value?.trim() ?? "";
  const theme = useMermaidTheme();
  const { labels } = useToolbar();
  const key = `${theme}\n${source}`;
  const [state, setState] = useState<RenderState>(() => ({
    key,
    svg: cache.get(key),
  }));
  const rendered = useRef(Boolean(state.svg));

  useEffect(() => {
    if (!source) {
      return;
    }
    if (cache.has(key)) {
      rendered.current = true;
      return;
    }
    let cancelled = false;
    const timer = setTimeout(
      async () => {
        try {
          const svg = await renderCached(source, theme);
          if (!cancelled) {
            rendered.current = true;
            setState({ key, svg });
          }
        } catch (error) {
          if (!cancelled) {
            setState((current) => ({
              error: error instanceof Error ? error.message : "",
              key,
              svg: current.svg,
            }));
          }
        }
      },
      rendered.current ? RENDER_DELAY : 0
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key, source, theme]);

  if (!source) {
    return (
      <div
        className={cn(
          "ext-mermaid-empty flex ec-ext-mermaid-empty items-center justify-center",
          className
        )}
      >
        {labels.emptyDiagram}
      </div>
    );
  }

  const failure = state.key === key ? state.error : undefined;
  const error = failure === "" ? labels.diagramError : failure;
  const svg = cache.get(key) ?? state.svg;

  if (!svg) {
    return (
      <div className={cn("ext-mermaid-fallback", className)}>
        <output
          className={cn(
            "block ec-ext-mermaid-message whitespace-pre-wrap",
            error
              ? "ec-ext-mermaid-message-error"
              : "ec-ext-mermaid-message-idle"
          )}
        >
          {error ?? labels.renderingDiagram}
        </output>
        <pre className="ec-ext-mermaid-fallback overflow-x-auto">
          <code>{source}</code>
        </pre>
      </div>
    );
  }

  return (
    <div className={cn("ext-mermaid-preview flex flex-col", className)}>
      {error && (
        <output className="ext-mermaid-error block ec-ext-mermaid-error whitespace-pre-wrap">
          {error}
        </output>
      )}
      <div
        className={cn(
          "ext-mermaid-svg flex justify-center overflow-auto ec-ext-mermaid-svg",
          error && "ec-ext-mermaid-svg-error"
        )}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
};
