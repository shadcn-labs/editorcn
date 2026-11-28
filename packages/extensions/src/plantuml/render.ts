import { useSyncExternalStore } from "react";

export type PlantUMLTheme = "dark" | "light";

const CACHE_LIMIT = 100;

export const cache = new Map<string, string>();
let queue: Promise<unknown> = Promise.resolve();
let renderCount = 0;

const settled = async (promise: Promise<unknown>) => {
  try {
    return await promise;
  } catch (error) {
    return error;
  }
};

/* eslint-disable promise/avoid-new */
const renderDiagram = (source: string, dark: boolean) => {
  const previous = queue;
  const task = (async () => {
    await previous;
    // @ts-expect-error @plantuml/core ships no type declarations
    const vizGlobal = await import("@plantuml/core/viz-global.js");
    // Bundled hosts may expose Viz on the module instead of globalThis.
    const globals = globalThis as typeof globalThis & {
      PLANTUML_VIZ?: unknown;
      Viz?: unknown;
    };
    const moduleExports = vizGlobal as {
      Viz?: unknown;
      default?: { Viz?: unknown };
    };
    const viz = moduleExports.Viz ?? moduleExports.default?.Viz ?? globals.Viz;
    if (viz) {
      globals.PLANTUML_VIZ = viz;
    }
    // @ts-expect-error @plantuml/core ships no type declarations
    const { renderToString } = await import("@plantuml/core");
    renderCount += 1;

    return new Promise<string>((resolve, reject) => {
      renderToString(
        source.split("\n"),
        (svg: string) => resolve(svg),
        (message: unknown) => {
          if (message instanceof Error) {
            reject(message);
            return;
          }
          reject(
            new Error(
              typeof message === "string"
                ? message
                : "Failed to compile PlantUML diagram"
            )
          );
        },
        { dark }
      );
    });
  })();
  queue = settled(task);
  return task;
};
/* eslint-enable promise/avoid-new */

export const remember = (key: string, svg: string) => {
  cache.delete(key);
  cache.set(key, svg);
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) {
      cache.delete(oldest);
    }
  }
};

const subscribeToTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ["class"],
    attributes: true,
  });
  return () => observer.disconnect();
};

export const usePlantUMLTheme = (): PlantUMLTheme =>
  useSyncExternalStore(
    subscribeToTheme,
    () =>
      document.documentElement.classList.contains("dark") ? "dark" : "light",
    () => "light"
  );

export const renderCached = async (source: string, dark: boolean) => {
  const key = `${dark}\n${source}`;
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }
  const svg = await renderDiagram(source, dark);
  remember(key, svg);
  return svg;
};
