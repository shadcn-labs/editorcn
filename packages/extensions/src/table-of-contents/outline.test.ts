import { Editor } from "@tiptap/core";
import type { TableOfContentsOptions } from "@tiptap/extension-table-of-contents";
import { StarterKit } from "@tiptap/starter-kit";
import { describe, expect, it, vi } from "vitest";

import { DocumentOutline } from ".";

describe("document outline", () => {
  it.each(["html", "json"])(
    "keeps saved anchors when reloading %s",
    async (format) => {
      const editor = new Editor({
        content: "<h2>Saved heading</h2>",
        extensions: [StarterKit, DocumentOutline],
      });
      let restored: Editor | undefined;
      try {
        await vi.waitFor(() =>
          expect(editor.storage.documentOutline.anchors).toHaveLength(1)
        );
        const [original] = editor.storage.documentOutline.anchors;
        restored = new Editor({
          content: format === "html" ? editor.getHTML() : editor.getJSON(),
          extensions: [StarterKit, DocumentOutline],
        });
        await vi.waitFor(() =>
          expect(restored?.storage.documentOutline.anchors).toHaveLength(1)
        );
        expect(restored.storage.documentOutline.anchors[0]?.id).toBe(
          original?.id
        );
      } finally {
        restored?.destroy();
        editor.destroy();
      }
    }
  );

  it("highlights the section at the top of a scrolling panel", async () => {
    const panel = document.createElement("div");
    const element = document.createElement("div");
    panel.append(element);
    document.body.append(panel);
    const editor = new Editor({
      content: "<h2>First</h2><h2>Second</h2>",
      element,
      extensions: [
        StarterKit,
        DocumentOutline.configure({ scrollParent: () => panel }),
      ],
    });
    try {
      await vi.waitFor(() =>
        expect(editor.storage.documentOutline.anchors).toHaveLength(2)
      );
      vi.spyOn(panel, "getBoundingClientRect").mockReturnValue({
        top: 100,
      } as DOMRect);
      const [first, second] = editor.storage.documentOutline.anchors;
      if (!first || !second) {
        throw new Error("Expected two headings");
      }
      vi.spyOn(first.dom, "getBoundingClientRect").mockReturnValue({
        top: 50,
      } as DOMRect);
      vi.spyOn(second.dom, "getBoundingClientRect").mockReturnValue({
        top: 300,
      } as DOMRect);
      panel.dispatchEvent(new Event("scroll"));
      expect(
        editor.storage.documentOutline.anchors.map((a) => a.isActive)
      ).toStrictEqual([true, false]);
      vi.mocked(second.dom.getBoundingClientRect).mockReturnValue({
        top: 90,
      } as DOMRect);
      panel.dispatchEvent(new Event("scroll"));
      expect(
        editor.storage.documentOutline.anchors.map((a) => a.isActive)
      ).toStrictEqual([false, true]);
    } finally {
      editor.destroy();
      panel.remove();
      vi.restoreAllMocks();
    }
  });

  it("keeps distinct links for repeated headings when the first is renamed", async () => {
    const onUpdate = vi.fn<NonNullable<TableOfContentsOptions["onUpdate"]>>();
    const editor = new Editor({
      content: "<h2>Introduction</h2><h2>Introduction</h2>",
      extensions: [StarterKit, DocumentOutline.configure({ onUpdate })],
    });
    try {
      await vi.waitFor(() =>
        expect(onUpdate.mock.calls.length).toBeGreaterThan(0)
      );
      const outline = editor.storage.documentOutline;
      const ids = outline.anchors.map((anchor) => anchor.id);
      expect(ids).toHaveLength(2);
      expect(new Set(ids).size).toBe(2);
      editor.commands.insertContentAt(1, "New ");
      expect(outline.anchors.map((anchor) => anchor.id)).toStrictEqual(ids);
      expect(outline.anchors[0]?.textContent).toBe("New Introduction");
      expect(editor.getHTML()).toContain(`id="${ids[0]}"`);
      expect(editor.getJSON().content?.[0]?.attrs?.id).toBe(ids[0]);
    } finally {
      editor.destroy();
    }
  });

  it("loads without an undo step or an update event", async () => {
    const onUpdate = vi.fn<() => void>();
    const editor = new Editor({
      content: "<h2>First</h2>",
      extensions: [StarterKit, DocumentOutline],
      onUpdate,
    });
    try {
      await vi.waitFor(() =>
        expect(editor.storage.documentOutline.anchors).toHaveLength(1)
      );
      expect(editor.can().undo()).toBeFalsy();
      expect(onUpdate).not.toHaveBeenCalled();
    } finally {
      editor.destroy();
    }
  });

  it("keeps heading ids that are already in the document", async () => {
    const editor = new Editor({
      content: '<h2 id="intro">First</h2>',
      extensions: [StarterKit, DocumentOutline],
    });
    try {
      await vi.waitFor(() =>
        expect(editor.storage.documentOutline.anchors[0]?.id).toBe("intro")
      );
      editor.commands.setContent('<h2 id="setup">Setup</h2>');
      expect(editor.storage.documentOutline.anchors[0]?.id).toBe("setup");
    } finally {
      editor.destroy();
    }
  });

  it("scrolls only the panel and marks the heading it lands on", async () => {
    const panel = document.createElement("div");
    const element = document.createElement("div");
    panel.append(element);
    document.body.append(panel);
    const editor = new Editor({
      content: "<h2>First</h2><h2>Second</h2><h2>Third</h2>",
      element,
      extensions: [
        StarterKit,
        DocumentOutline.configure({ scrollParent: () => panel }),
      ],
    });
    try {
      await vi.waitFor(() =>
        expect(editor.storage.documentOutline.anchors).toHaveLength(3)
      );
      const { anchors, scrollToAnchor } = editor.storage.documentOutline;
      const tops = [-200, 300.4, 700];
      vi.spyOn(panel, "getBoundingClientRect").mockReturnValue({
        top: 100,
      } as DOMRect);
      for (const [index, { dom }] of anchors.entries()) {
        dom.style.scrollMarginTop = "20px";
        vi.spyOn(dom, "getBoundingClientRect").mockImplementation(
          () => ({ top: tops[index] }) as DOMRect
        );
      }
      const scrollPanel = vi.spyOn(panel, "scrollTo");
      const [, second] = anchors;
      if (!second) {
        throw new Error("Expected a second heading");
      }
      const scrollPage = vi.spyOn(second.dom, "scrollIntoView");
      scrollToAnchor(second.id);
      expect(scrollPage).not.toHaveBeenCalled();
      expect(scrollPanel.mock.calls[0]?.[0]).toMatchObject({
        top: expect.closeTo(180.4),
      });
      tops[1] = 120.4;
      panel.dispatchEvent(new Event("scroll"));
      expect(
        editor.storage.documentOutline.anchors.map((a) => a.isActive)
      ).toStrictEqual([false, true, false]);
    } finally {
      editor.destroy();
      panel.remove();
      vi.restoreAllMocks();
    }
  });

  it("keeps the chosen heading active until the reader scrolls", async () => {
    const editor = new Editor({
      content: "<h2>First</h2><h2>Second</h2>",
      extensions: [StarterKit, DocumentOutline],
    });
    const active = () =>
      editor.storage.documentOutline.anchors.map((a) => a.isActive);
    try {
      await vi.waitFor(() =>
        expect(editor.storage.documentOutline.anchors).toHaveLength(2)
      );
      const { anchors, scrollToAnchor } = editor.storage.documentOutline;
      scrollToAnchor(anchors[0]?.id ?? "");
      window.dispatchEvent(new Event("scroll"));
      expect(active()).toStrictEqual([true, false]);
      window.dispatchEvent(new Event("wheel"));
      window.dispatchEvent(new Event("scroll"));
      expect(active()).toStrictEqual([false, true]);
    } finally {
      editor.destroy();
    }
  });
});
