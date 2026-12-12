"use client";

const ABORTED = "Transition was aborted because of invalid state";

const normalize = (error: unknown) => {
  if (
    error instanceof DOMException &&
    error.name === "InvalidStateError" &&
    error.message.startsWith(ABORTED) &&
    error.message !== ABORTED
  ) {
    throw new DOMException(ABORTED, "InvalidStateError");
  }
  throw error;
};

const install = () => {
  if (
    typeof document === "undefined" ||
    typeof document.startViewTransition !== "function" ||
    "__editorcnViewTransitionShim" in document
  ) {
    return;
  }
  const start = document.startViewTransition.bind(document);
  Object.assign(document, { __editorcnViewTransitionShim: true });
  document.startViewTransition = ((...args: Parameters<typeof start>) => {
    const transition = start(...args);
    const ready = (async () => {
      try {
        await transition.ready;
      } catch (error) {
        normalize(error);
      }
    })();
    return new Proxy(transition, {
      get: (target, key) => {
        if (key === "ready") {
          return ready;
        }
        const value = Reflect.get(target, key, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  }) as typeof document.startViewTransition;
};

install();

export const ViewTransitionShim = () => null;
