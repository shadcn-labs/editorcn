const ACTIVE_FOR = 2500;

const LABEL_SPACE = 24;

const CARET_CLASS = "collaboration-carets__caret";

interface CaretUser {
  color?: string;
  name?: string;
}

interface Awareness {
  off: (event: "change", handler: AwarenessHandler) => void;
  on: (event: "change", handler: AwarenessHandler) => void;
}

interface EditsSource {
  clientID: number;
  off: (event: "afterTransaction", handler: EditsHandler) => void;
  on: (event: "afterTransaction", handler: EditsHandler) => void;
}

type EditsHandler = (transaction: {
  afterState: Map<number, number>;
  beforeState: Map<number, number>;
  local: boolean;
}) => void;

type AwarenessHandler = (changes: {
  added: number[];
  updated: number[];
}) => void;

const selectionRender = (user: CaretUser) => ({
  class: "collaboration-carets__selection",
  style: `--caret-color: ${user.color ?? "currentColor"}`,
});

export const createCaretActivity = () => {
  const activeUntil = new Map<number, number>();
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  let root: HTMLElement | null = null;

  const isActive = (clientId: number) =>
    (activeUntil.get(clientId) ?? 0) > Date.now();

  const place = (caret: HTMLElement) => {
    if (!root) {
      return;
    }
    const space =
      caret.getBoundingClientRect().top - root.getBoundingClientRect().top;
    caret.toggleAttribute("data-below", space < LABEL_SPACE);
  };

  const setActive = (clientId: number, active: boolean) => {
    for (const caret of root?.querySelectorAll<HTMLElement>(
      `.${CARET_CLASS}[data-client-id="${clientId}"]`
    ) ?? []) {
      if (active) {
        place(caret);
      }
      caret.toggleAttribute("data-active", active);
    }
  };

  const touch = (clientId: number) => {
    activeUntil.set(clientId, Date.now() + ACTIVE_FOR);
    setActive(clientId, true);
    clearTimeout(timers.get(clientId));
    timers.set(
      clientId,
      setTimeout(() => {
        timers.delete(clientId);
        activeUntil.delete(clientId);
        setActive(clientId, false);
      }, ACTIVE_FOR)
    );
  };

  const render = (user: CaretUser, clientId: number) => {
    const caret = document.createElement("span");
    caret.className = CARET_CLASS;
    caret.dataset.clientId = String(clientId);
    caret.style.setProperty("--caret-color", user.color ?? "currentColor");
    caret.toggleAttribute("data-active", isActive(clientId));

    const label = document.createElement("span");
    label.className = "collaboration-carets__label";
    label.textContent = user.name ?? "Anonymous";

    caret.append("⁠", label, "⁠");
    requestAnimationFrame(() => {
      if (caret.isConnected) {
        place(caret);
      }
    });
    return caret;
  };

  const attach = (
    awareness: Awareness,
    doc: EditsSource,
    element: HTMLElement
  ) => {
    root = element;
    const onChange: AwarenessHandler = ({ added, updated }) => {
      for (const clientId of [...added, ...updated]) {
        if (clientId !== doc.clientID) {
          touch(clientId);
        }
      }
    };
    const onEdit: EditsHandler = ({ afterState, beforeState, local }) => {
      if (local) {
        return;
      }
      for (const [clientId, clock] of afterState) {
        if (clock !== beforeState.get(clientId) && clientId !== doc.clientID) {
          touch(clientId);
        }
      }
    };
    awareness.on("change", onChange);
    doc.on("afterTransaction", onEdit);
    return () => {
      awareness.off("change", onChange);
      doc.off("afterTransaction", onEdit);
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
      activeUntil.clear();
      root = null;
    };
  };

  return { attach, render, selectionRender };
};
