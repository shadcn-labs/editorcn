import { Extension } from "@tiptap/core";
import type { Editor } from "@tiptap/core";
import { TableOfContents as TiptapTableOfContents } from "@tiptap/extension-table-of-contents";
import type {
  TableOfContentData,
  TableOfContentsOptions,
} from "@tiptap/extension-table-of-contents";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { Transaction } from "@tiptap/pm/state";

type OutlineOptions = Pick<TableOfContentsOptions, "onUpdate" | "scrollParent">;

interface OutlineStorage {
  anchors: TableOfContentData;
  listeners: Set<() => void>;
  release: () => void;
  scrollToAnchor: (id: string) => void;
  targetId: string | null;
}

declare module "@tiptap/core" {
  interface Storage {
    documentOutline: OutlineStorage;
  }
}

const RELEASE_EVENTS = ["keydown", "pointerdown", "touchmove", "wheel"];

const createId = () => `toc-${crypto.randomUUID()}`;

const assignIds = (tr: Transaction) => {
  const used = new Set<string>();
  tr.doc.descendants((node, pos) => {
    if (node.type.name !== "heading" || !node.textContent) {
      return;
    }
    const { "data-toc-id": tocId, id } = node.attrs;
    const saved = [tocId, id].find((value) => value && !used.has(value));
    const next = saved ?? createId();
    used.add(next);
    if (tocId !== next || id !== next) {
      tr.setNodeMarkup(pos, undefined, {
        ...node.attrs,
        "data-toc-id": next,
        id: next,
      });
    }
  });
  return tr;
};

const resolvePanel = (scrollParent: OutlineOptions["scrollParent"]) => {
  const parent =
    typeof scrollParent === "function" ? scrollParent() : scrollParent;
  return parent instanceof HTMLElement ? parent : null;
};

const topOf = (panel: HTMLElement | null) =>
  panel ? panel.getBoundingClientRect().top + panel.clientTop : 0;

const offsetOf = (dom: HTMLElement, panel: HTMLElement | null) =>
  dom.getBoundingClientRect().top -
  topOf(panel) -
  (Number.parseFloat(getComputedStyle(dom).scrollMarginTop) || 0);

const isAtEnd = (panel: HTMLElement | null) => {
  const { clientHeight, scrollHeight, scrollTop } =
    panel ?? document.documentElement;
  return scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1;
};

export const DocumentOutline = Extension.create<OutlineOptions, OutlineStorage>(
  {
    addExtensions() {
      const { onUpdate, scrollParent } = this.options;
      return [
        TiptapTableOfContents.configure({
          getId: createId,
          ...(scrollParent && { scrollParent }),
          onUpdate(this: { editor: Editor }, anchors, isCreate) {
            const panel = resolvePanel(scrollParent);
            const atEnd = isAtEnd(panel);
            const scrolled = anchors.map((anchor) => ({
              ...anchor,
              isScrolledOver: atEnd || offsetOf(anchor.dom, panel) <= 1,
            }));
            const storage = this.editor.storage.documentOutline;
            const target = anchors.find(({ id }) => id === storage.targetId);
            const activeId = (
              target ??
              scrolled.findLast((anchor) => anchor.isScrolledOver) ??
              scrolled[0]
            )?.id;
            const updated = scrolled.map((anchor) => ({
              ...anchor,
              isActive: anchor.id === activeId,
            }));
            storage.anchors = updated;
            for (const notify of storage.listeners) {
              notify();
            }
            onUpdate?.(updated, isCreate);
          },
        }),
      ];
    },

    addProseMirrorPlugins: () => [
      new Plugin({
        appendTransaction: (transactions, _, state) => {
          if (
            !transactions.some((tr) => tr.docChanged) ||
            transactions.some((tr) => tr.getMeta("composition"))
          ) {
            return null;
          }
          const tr = assignIds(state.tr);
          return tr.docChanged ? tr : null;
        },
        key: new PluginKey("documentOutline"),
      }),
    ],

    addStorage: () => ({
      anchors: [],
      listeners: new Set(),
      release: () => null,
      scrollToAnchor: () => null,
      targetId: null,
    }),

    name: "documentOutline",

    onCreate() {
      const storage = this.editor.storage.documentOutline;
      const { scrollParent } = this.options;
      storage.release = () => {
        storage.targetId = null;
      };
      for (const event of RELEASE_EVENTS) {
        window.addEventListener(event, storage.release, {
          capture: true,
          passive: true,
        });
      }
      storage.scrollToAnchor = (id) => {
        const dom = storage.anchors.find((anchor) => anchor.id === id)?.dom;
        if (!dom) {
          return;
        }
        storage.targetId = id;
        this.editor.commands.updateTableOfContents();
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches
          ? "instant"
          : "smooth";
        const panel = resolvePanel(scrollParent);
        if (panel) {
          const top = panel.scrollTop + offsetOf(dom, panel);
          panel.scrollTo({ behavior, top });
        } else {
          dom.scrollIntoView({ behavior, block: "start" });
        }
      };
      const tr = assignIds(this.editor.state.tr);
      if (tr.docChanged) {
        this.editor.view.dispatch(
          tr.setMeta("addToHistory", false).setMeta("preventUpdate", true)
        );
      }
    },

    onDestroy() {
      const { release } = this.editor.storage.documentOutline;
      for (const event of RELEASE_EVENTS) {
        window.removeEventListener(event, release, {
          capture: true,
        });
      }
    },

    priority: 110,
  }
);
