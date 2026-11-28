import { AlertCircleIcon, GhostIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Spinner } from "../ui/spinner";
import { renderCached, usePlantUMLTheme } from "./render";
import type { PlantUMLAttributes } from "./types";

const RENDER_DELAY = 300;

type RenderState =
  | { kind: "idle"; key: string; svg?: string }
  | { kind: "loading"; key: string; svg?: string }
  | { kind: "ready"; key: string; svg: string }
  | { kind: "error"; key: string; error: string; svg?: string };

/** Effect-based PlantUML renderer: no react-query / next-themes required. */
export const NodeMapping = (attrs: PlantUMLAttributes) => {
  const source = attrs.value?.trim() ?? "";
  const theme = usePlantUMLTheme();
  const dark = theme === "dark";
  const key = `${dark}\n${source}`;

  const [state, setState] = useState<RenderState>(() => ({ kind: "idle", key }));
  const rendered = useRef(Boolean(source));

  useEffect(() => {
    if (!source) {
      setState({ kind: "idle", key });
      return;
    }

    rendered.current = false;
    let cancelled = false;

    const timer = setTimeout(() => {
      setState((previous) => ({
        kind: "loading",
        key,
        svg: previous.svg,
      }));

      renderCached(source, dark)
        .then((svg) => {
          if (cancelled) {
            return;
          }
          rendered.current = true;
          setState({ kind: "ready", key, svg });
        })
        .catch((error: unknown) => {
          if (cancelled) {
            return;
          }
          setState((previous) => ({
            kind: "error",
            key,
            error:
              error instanceof Error
                ? error.message
                : "Failed to compile PlantUML diagram",
            svg: previous.svg,
          }));
        });
    }, RENDER_DELAY);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [dark, key, source]);

  if (!source) {
    return (
      <div className="flex min-h-[220px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-muted-foreground/20 p-6 text-center text-muted-foreground">
        <GhostIcon className="size-6 shrink-0 opacity-40" />
        <span className="text-xs">
          No PlantUML diagram defined. Switch to the "Code" tab to write one.
        </span>
      </div>
    );
  }

  const svg = state.svg ?? "";
  const showSpinner = state.kind === "loading" && !rendered.current;
  const showSource = !svg && (state.kind === "idle" || state.kind === "loading");

  if (showSpinner) {
    return (
      <div className="flex min-h-[220px] w-full items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="relative flex size-full min-h-[220px] items-center justify-center overflow-auto p-4">
      <div role="status" aria-live="polite" className="sr-only">
        {state.kind === "error" ? state.error : null}
      </div>

      {state.kind === "loading" && svg ? (
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5 rounded-full border bg-background/80 px-2 py-0.5 text-[10px] text-muted-foreground shadow-xs backdrop-blur">
          <Spinner className="size-3" />
          <span>Updating...</span>
        </div>
      ) : null}

      {state.kind === "error" ? (
        <div className="text-destructive-foreground absolute inset-x-2 bottom-2 z-10 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/90 px-3 py-1.5 text-xs shadow-sm backdrop-blur">
          <AlertCircleIcon className="size-4 shrink-0" />
          <span className="truncate">{state.error}</span>
        </div>
      ) : null}

      {showSource ? (
        <pre className="max-h-[220px] w-full overflow-auto rounded-lg border border-border bg-muted/40 p-3 text-[11px]">
          <code>{source}</code>
        </pre>
      ) : (
        <div
          className="flex size-full items-center justify-center [&_svg]:h-auto [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
          suppressHydrationWarning
        />
      )}
    </div>
  );
};
