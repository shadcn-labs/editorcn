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

const withAvatar = (avatar: string) => ({
  user: { avatar, color: "#16a34a", name: "Ada Lovelace" },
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

  it("skips presence with fields of the wrong type", () => {
    room.others = [
      { connectionId: 1, presence: { user: { color: "#16a34a", name: 42 } } },
      { connectionId: 2, presence: { user: { color: "", name: "Ada" } } },
      {
        connectionId: 3,
        presence: { user: { avatar: 7, color: "#16a34a", name: "Ada" } },
      },
      { connectionId: 4, presence: person("Grace Hopper") },
    ];
    const { container, root } = render(<CollaboratorAvatars />);
    const labels = [...container.querySelectorAll("li")].map((item) =>
      item.getAttribute("aria-label")
    );
    expect(labels).toStrictEqual(["Grace Hopper"]);
    act(() => root.unmount());
  });

  it("tries a new avatar after an earlier one failed", () => {
    room.self = { presence: withAvatar("/broken.png") };
    const { container, root } = render(<CollaboratorAvatars />);
    act(() => {
      container.querySelector("img")?.dispatchEvent(new Event("error"));
    });
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe("AL");
    room.self = { presence: withAvatar("/ada.png") };
    act(() => root.render(<CollaboratorAvatars />));
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "/ada.png"
    );
    act(() => root.unmount());
  });
});
