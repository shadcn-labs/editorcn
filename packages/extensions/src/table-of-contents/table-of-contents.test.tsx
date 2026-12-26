import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

import { DocumentOutline } from ".";
import { TableOfContents } from "./table-of-contents";

describe("outline sidebar", () => {
  it("renders heading links, follows updates, and scrolls on activation", async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    const editor = new Editor({
      content: "<h2>First</h2><h3>Nested</h3>",
      extensions: [StarterKit, DocumentOutline],
    });
    try {
      await vi.waitFor(() =>
        expect(editor.storage.documentOutline.anchors).toHaveLength(2)
      );
      await act(() => root.render(<TableOfContents editor={editor} />));
      const [first] = editor.storage.documentOutline.anchors;
      if (!first) {
        throw new Error("Expected the first heading");
      }
      const scroll = vi.spyOn(first.dom, "scrollIntoView");
      const link = container.querySelector("a");
      if (!link) {
        throw new Error("Expected an outline link");
      }
      expect(link.getAttribute("href")).toBe(`#${first.id}`);
      expect(
        container.querySelector('[aria-current="location"]')?.textContent
      ).toBe("Nested");
      await act(() => link.click());
      expect(scroll.mock.calls[0]?.[0]).toStrictEqual({
        behavior: "smooth",
        block: "start",
      });
      await act(() => {
        editor.commands.insertContentAt(1, "Updated ");
      });
      expect(container.querySelector("a")?.textContent).toBe("Updated First");
      await act(() => {
        editor.commands.setContent("<p>No headings</p>");
      });
      expect(container.querySelector("nav")).toBeNull();
    } finally {
      await act(() => root.unmount());
      editor.destroy();
      container.remove();
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }
  });
});
