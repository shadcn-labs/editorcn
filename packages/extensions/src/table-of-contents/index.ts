import { Extension } from "@tiptap/core";
import type { Editor } from "@tiptap/core";
import { TableOfContents as TiptapTableOfContents } from "@tiptap/extension-table-of-contents";
import type {
  TableOfContentData,
  TableOfContentsOptions,
} from "@tiptap/extension-table-of-contents";

interface OutlineStorage {
  anchors: TableOfContentData;
  listeners: Set<() => void>;
}

declare module "@tiptap/core" {
  interface Storage {
    documentOutline: OutlineStorage;
  }
}

export const DocumentOutline = Extension.create<
  Pick<TableOfContentsOptions, "onUpdate" | "scrollParent">,
  OutlineStorage
>({
  addExtensions() {
    const { onUpdate, scrollParent } = this.options;
    return [
      TiptapTableOfContents.configure({
        getId: () => `toc-${crypto.randomUUID()}`,
        ...(this.options.scrollParent && {
          scrollParent: this.options.scrollParent,
        }),
        onUpdate(this: { editor: Editor }, anchors, isCreate) {
          const parent =
            typeof scrollParent === "function" ? scrollParent() : scrollParent;
          const top =
            parent instanceof HTMLElement
              ? parent.getBoundingClientRect().top + parent.clientTop
              : 0;
          let activeId = anchors[0]?.id;
          const visibleAnchors = anchors
            .map((anchor) => {
              const isScrolledOver =
                anchor.dom.getBoundingClientRect().top <= top;
              if (isScrolledOver) {
                activeId = anchor.id;
              }
              return { ...anchor, isScrolledOver };
            })
            .map((anchor) => ({
              ...anchor,
              isActive: anchor.id === activeId,
            }));
          const storage = this.editor.storage.documentOutline;
          storage.anchors = visibleAnchors;
          for (const notify of storage.listeners) {
            notify();
          }
          onUpdate?.(visibleAnchors, isCreate);
        },
      }),
    ];
  },

  addStorage() {
    return { anchors: [], listeners: new Set() };
  },

  name: "documentOutline",
});
