import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CollaboratorAvatars } from "./avatars";
import {
  COLLABORATION_COLORS,
  createGuestUser,
  getInitials,
  toPresenceUser,
} from "./user";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const room = vi.hoisted(() => ({
  others: [] as { connectionId: number; presence: unknown }[],
  self: { presence: {} as unknown },
}));

vi.mock(import("@liveblocks/react/suspense"), async (importOriginal) => ({
  ...(await importOriginal()),
  useOthers: ((select: (list: typeof room.others) => unknown) =>
    select(room.others)) as never,
  useSelf: ((select: (me: typeof room.self) => unknown) =>
    select(room.self)) as never,
}));

const render = (ui: React.ReactNode) => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  act(() => root.render(ui));
  return { container, root };
};

const person = (name: string) => ({
  user: { color: "#16a34a", name },
});

describe("collaboration users", () => {
  it("builds initials from up to two words", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("grace  brewster hopper")).toBe("GB");
    expect(getInitials("Linus")).toBe("L");
  });

  it("creates guests with a palette color that carets can tint", () => {
    const guest = createGuestUser();
    expect(COLLABORATION_COLORS).toContain(guest.color);
    expect(guest.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(guest.name).toMatch(/^Guest \w+$/);
  });

  it("keeps presence JSON-safe", () => {
    expect(toPresenceUser({ color: "#2563eb", name: "Ada" })).toStrictEqual({
      color: "#2563eb",
      name: "Ada",
    });
  });
});

describe(CollaboratorAvatars, () => {
  afterEach(() => {
    document.body.innerHTML = "";
    room.others = [];
    room.self = { presence: {} };
  });

  it("lists you first, then others, and collapses the rest", () => {
    room.self = { presence: person("Ada Lovelace") };
    room.others = ["Grace Hopper", "Alan Turing", "Linus", "Margaret"].map(
      (name, index) => ({ connectionId: index, presence: person(name) })
    );
    const { container, root } = render(<CollaboratorAvatars max={3} />);
    const labels = [...container.querySelectorAll("li")].map((item) =>
      item.getAttribute("aria-label")
    );
    expect(labels).toStrictEqual([
      "Ada Lovelace (you)",
      "Grace Hopper",
      "Alan Turing",
      "2 more: Linus, Margaret",
    ]);
    act(() => root.unmount());
  });

  it("skips people without a name and renders nothing when empty", () => {
    room.others = [{ connectionId: 1, presence: {} }];
    const { container, root } = render(<CollaboratorAvatars />);
    expect(container.innerHTML).toBe("");
    act(() => root.unmount());
  });
});
