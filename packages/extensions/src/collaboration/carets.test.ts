import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCaretActivity } from "./carets";

type Handler = (payload: never) => void;

const emitter = () => {
  const handlers = new Map<string, Set<Handler>>();
  return {
    emit: (event: string, payload: unknown) => {
      for (const handler of handlers.get(event) ?? []) {
        handler(payload as never);
      }
    },
    off: (event: string, handler: Handler) =>
      handlers.get(event)?.delete(handler),
    on: (event: string, handler: Handler) => {
      handlers.set(event, (handlers.get(event) ?? new Set()).add(handler));
    },
  };
};

const setup = () => {
  const carets = createCaretActivity();
  const awareness = emitter();
  const doc = { ...emitter(), clientID: 1 };
  const root = document.createElement("div");
  const caret = carets.render({ color: "#16a34a", name: "Ada" }, 2);
  root.append(caret);
  const detach = carets.attach(awareness, doc, root);
  return { awareness, caret, carets, detach, doc };
};

describe(createCaretActivity, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders a caret with the person's name and color", () => {
    const { caret, carets } = setup();
    expect(caret.dataset.clientId).toBe("2");
    expect(caret.style.getPropertyValue("--caret-color")).toBe("#16a34a");
    expect(caret.textContent).toContain("Ada");
    expect(carets.selectionRender({ color: "red" })).toStrictEqual({
      class: "collaboration-carets__selection",
      style: "--caret-color: red",
    });
  });

  it("shows the name while someone moves, then hides it", () => {
    const { awareness, caret } = setup();
    expect(caret.dataset.active).toBeUndefined();
    awareness.emit("change", { added: [], updated: [2] });
    expect(caret.dataset.active).toBe("");
    vi.advanceTimersByTime(2500);
    expect(caret.dataset.active).toBeUndefined();
  });

  it("shows the name when someone's edits arrive, but not for your own", () => {
    const { caret, doc } = setup();
    doc.emit("afterTransaction", {
      afterState: new Map([[1, 5]]),
      beforeState: new Map([[1, 4]]),
      local: false,
    });
    expect(caret.dataset.active).toBeUndefined();
    doc.emit("afterTransaction", {
      afterState: new Map([[2, 3]]),
      beforeState: new Map([[2, 1]]),
      local: false,
    });
    expect(caret.dataset.active).toBe("");
  });

  it("keeps the name on a caret rendered while active", () => {
    const { awareness, carets } = setup();
    awareness.emit("change", { added: [2], updated: [] });
    const redrawn = carets.render({ color: "#16a34a", name: "Ada" }, 2);
    expect(redrawn.dataset.active).toBe("");
  });

  it("stops listening after detach", () => {
    const { awareness, caret, detach } = setup();
    detach();
    awareness.emit("change", { added: [], updated: [2] });
    expect(caret.dataset.active).toBeUndefined();
  });
});
