import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
} from "@floating-ui/dom";
import { posToDOMRect } from "@tiptap/core";
import type { Editor } from "@tiptap/core";
import { keydownHandler } from "@tiptap/pm/keymap";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { Transaction } from "@tiptap/pm/state";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from "react";

import {
  applyLink,
  getCaretLink,
  getLinkAt,
  getLinkFormTarget,
  getLinkType,
  hasForcedLinkTarget,
  normalizeLinkHref,
  onLinkFormRequest,
  openLinkHref,
  removeLink,
} from "./link";
import type { LinkDetails, LinkFormTarget, LinkInput, LinkRange } from "./link";

// The hover card and link form state shared by `editor` and `block-editor`.
// Each package keeps an identical copy of this file and renders its own UI.

export type LinkMenuView =
  | { kind: "closed" }
  | { kind: "preview"; link: LinkDetails }
  | { kind: "form"; target: LinkFormTarget };

type Timer = ReturnType<typeof setTimeout>;

const stopTimer = (timer: { current: Timer | null }) => {
  if (timer.current !== null) {
    clearTimeout(timer.current);
    timer.current = null;
  }
};

const HOVER_OPEN_DELAY = 300;
const HOVER_CLOSE_DELAY = 200;
const HIDE_BUBBLE_MENU_META = "hideBubbleMenu";

const sameRange = (a: LinkRange | null, b: LinkRange | null) =>
  a === b || (a !== null && b !== null && a.from === b.from && a.to === b.to);

const sameLink = (a: LinkDetails | null, b: LinkDetails | null) =>
  sameRange(a, b) && a?.href === b?.href && a?.newTab === b?.newTab;

const mapRange = <T extends LinkRange>(value: T, tr: Transaction): T | null => {
  const from = tr.mapping.mapResult(value.from, 1).pos;
  const to = tr.mapping.mapResult(value.to, -1).pos;
  if (to < from || (value.to > value.from && to === from)) {
    return null;
  }
  return { ...value, from, to };
};

const clampRange = (editor: Editor, { from, to }: LinkRange) => {
  const { size } = editor.state.doc.content;
  return {
    from: Math.min(Math.max(from, 0), size),
    to: Math.min(Math.max(to, 0), size),
  };
};

/**
 * Drives the link hover card and link form for one editor: hover and caret
 * detection, Mod+K, Escape, Alt+F10 (moves focus into the card) and the
 * actions. Everything is scoped to `editor`.
 */
export const useLinkMenu = (editor: Editor | null) => {
  const [hover, setHover] = useState<LinkDetails | null>(null);
  const [caret, setCaret] = useState<LinkDetails | null>(null);
  const [form, setForm] = useState<LinkFormTarget | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const dismissedAt = useRef<number | null>(null);
  const openTimer = useRef<Timer | null>(null);
  const closeTimer = useRef<Timer | null>(null);
  const enabled = Boolean(editor && getLinkType(editor));

  const clearTimers = useCallback(() => {
    stopTimer(openTimer);
    stopTimer(closeTimer);
  }, []);

  const view: LinkMenuView = (() => {
    if (form) {
      return { kind: "form", target: form };
    }
    const link = hover ?? caret;
    return link ? { kind: "preview", link } : { kind: "closed" };
  })();

  const viewRef = useRef(view);
  useEffect(() => {
    viewRef.current = view;
  });

  const readCaret = useCallback(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    const focused =
      editor.isFocused ||
      Boolean(cardRef.current?.contains(document.activeElement));
    const { from } = editor.state.selection;
    if (dismissedAt.current !== null && dismissedAt.current !== from) {
      dismissedAt.current = null;
    }
    const next =
      focused && editor.isEditable && dismissedAt.current === null
        ? getCaretLink(editor)
        : null;
    setCaret((current) => (sameLink(current, next) ? current : next));
  }, [editor]);

  const openForm = useCallback(
    (link?: LinkDetails | null) => {
      if (!editor || editor.isDestroyed || !editor.isEditable) {
        return false;
      }
      clearTimers();
      setHover(null);
      setForm(getLinkFormTarget(editor, link));
      if (!editor.state.selection.empty) {
        editor.view.dispatch(
          editor.state.tr.setMeta(HIDE_BUBBLE_MENU_META, true)
        );
      }
      return true;
    },
    [clearTimers, editor]
  );

  const closeForm = useCallback(
    (refocus = true) => {
      setForm(null);
      if (refocus && editor && !editor.isDestroyed) {
        editor.commands.focus();
      }
    },
    [editor]
  );

  const dismiss = useCallback(() => {
    clearTimers();
    setHover(null);
    if (editor && !editor.isDestroyed) {
      dismissedAt.current = editor.state.selection.from;
    }
    setCaret(null);
  }, [clearTimers, editor]);

  const focusCard = useCallback(() => {
    cardRef.current
      ?.querySelector<HTMLElement>("button:not(:disabled), a[href], input")
      ?.focus();
  }, []);

  // Editor events: caret tracking, keeping ranges in step with the document.
  useEffect(() => {
    if (!editor || !enabled) {
      return;
    }
    const onTransaction = ({ transaction }: { transaction: Transaction }) => {
      if (transaction.docChanged) {
        setHover((current) => current && mapRange(current, transaction));
        setForm((current) => current && mapRange(current, transaction));
      }
      readCaret();
    };
    const onBlur = ({ event }: { event: FocusEvent }) => {
      const next = event.relatedTarget as Node | null;
      if (next && cardRef.current?.contains(next)) {
        return;
      }
      setCaret(null);
    };
    editor.on("transaction", onTransaction);
    editor.on("focus", readCaret);
    editor.on("blur", onBlur);
    return () => {
      editor.off("transaction", onTransaction);
      editor.off("focus", readCaret);
      editor.off("blur", onBlur);
    };
  }, [editor, enabled, readCaret]);

  // Toolbar and bubble menu buttons of this editor open the form.
  useEffect(() => {
    if (!editor || !enabled) {
      return;
    }
    return onLinkFormRequest(editor, () => {
      openForm();
    });
  }, [editor, enabled, openForm]);

  // Hover detection and keyboard shortcuts, registered on this editor only.
  const handlers = useRef({ dismiss, focusCard, openForm });
  useEffect(() => {
    handlers.current = { dismiss, focusCard, openForm };
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed || !enabled) {
      return;
    }
    const key = new PluginKey("editorcnLinkMenu");
    const scheduleClose = () => {
      stopTimer(openTimer);
      stopTimer(closeTimer);
      closeTimer.current = setTimeout(() => setHover(null), HOVER_CLOSE_DELAY);
    };
    const plugin = new Plugin({
      key,
      props: {
        handleDOMEvents: {
          mousedown: () => {
            stopTimer(openTimer);
            return false;
          },
          mouseout: (_view, event) => {
            const anchor = (event.target as Element | null)?.closest?.("a");
            const next = event.relatedTarget as Node | null;
            if (!anchor || (next && anchor.contains(next))) {
              return false;
            }
            if (next && cardRef.current?.contains(next)) {
              stopTimer(closeTimer);
              return false;
            }
            scheduleClose();
            return false;
          },
          mouseover: (editorView, event) => {
            const anchor = (event.target as Element | null)?.closest?.("a");
            if (!anchor || !editorView.dom.contains(anchor) || event.buttons) {
              return false;
            }
            stopTimer(closeTimer);
            stopTimer(openTimer);
            const show = () => {
              if (editor.isDestroyed || viewRef.current.kind === "form") {
                return;
              }
              const link = getLinkAt(editor, editorView.posAtDOM(anchor, 0));
              setHover((current) => (sameLink(current, link) ? current : link));
            };
            if (viewRef.current.kind === "preview") {
              show();
            } else {
              openTimer.current = setTimeout(show, HOVER_OPEN_DELAY);
            }
            return false;
          },
        },
        handleKeyDown: keydownHandler({
          "Alt-F10": () => {
            if (viewRef.current.kind !== "preview") {
              return false;
            }
            handlers.current.focusCard();
            return true;
          },
          Escape: () => {
            if (viewRef.current.kind !== "preview") {
              return false;
            }
            handlers.current.dismiss();
            return true;
          },
          "Mod-k": () => handlers.current.openForm(),
        }),
      },
    });
    editor.registerPlugin(plugin, (added, plugins) => [added, ...plugins]);
    return () => {
      stopTimer(openTimer);
      stopTimer(closeTimer);
      if (!editor.isDestroyed) {
        editor.unregisterPlugin(key);
      }
    };
  }, [editor, enabled]);

  // Clicking outside an open form closes it.
  useEffect(() => {
    if (!form) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) {
        setForm(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, true);
  }, [form]);

  const cardHandlers = {
    onBlur: (event: ReactFocusEvent<HTMLDivElement>) => {
      const next = event.relatedTarget as Node | null;
      if (
        viewRef.current.kind === "preview" &&
        !cardRef.current?.contains(next) &&
        !editor?.view.dom.contains(next)
      ) {
        setCaret(null);
      }
    },
    onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key !== "Escape") {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (viewRef.current.kind === "form") {
        closeForm();
        return;
      }
      dismiss();
      editor?.commands.focus();
    },
    onMouseEnter: () => stopTimer(closeTimer),
    onMouseLeave: () => {
      if (hover) {
        closeTimer.current = setTimeout(
          () => setHover(null),
          HOVER_CLOSE_DELAY
        );
      }
    },
  };

  const actions = {
    /** Applies the form. Returns an error key when the URL is not usable. */
    apply: (input: LinkInput): "invalid" | null => {
      if (!(editor && form)) {
        return null;
      }
      const href = normalizeLinkHref(input.href);
      if (!href || !applyLink(editor, form, { ...input, href })) {
        return "invalid";
      }
      setForm(null);
      return null;
    },
    cancel: () => closeForm(),
    copy: async (link: LinkDetails) => {
      try {
        await navigator.clipboard.writeText(link.href);
        return true;
      } catch {
        return false;
      }
    },
    edit: (link: LinkDetails) => openForm(link),
    open: (link: LinkDetails) => openLinkHref(link.href),
    remove: (range: LinkRange) => {
      if (!editor) {
        return;
      }
      clearTimers();
      setHover(null);
      setForm(null);
      removeLink(editor, range);
    },
  };

  return {
    actions,
    cardHandlers,
    cardRef,
    forcedTarget: editor ? hasForcedLinkTarget(editor) : false,
    view: enabled ? view : ({ kind: "closed" } as LinkMenuView),
  };
};

const HIDDEN: CSSProperties = {
  left: 0,
  position: "fixed",
  top: 0,
  visibility: "hidden",
};

/** Positions the card under `range` and keeps it there while the page scrolls or resizes. */
export const useLinkMenuPosition = (
  editor: Editor | null,
  range: LinkRange | null
) => {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [style, setStyle] = useState<CSSProperties>(HIDDEN);
  const from = range?.from;
  const to = range?.to;

  useLayoutEffect(() => {
    if (
      !editor ||
      editor.isDestroyed ||
      !node ||
      from === undefined ||
      to === undefined
    ) {
      return;
    }
    const reference = {
      contextElement: editor.view.dom,
      getBoundingClientRect: () => {
        const clamped = clampRange(editor, { from, to });
        return posToDOMRect(editor.view, clamped.from, clamped.to);
      },
    };
    let active = true;
    const update = async () => {
      const { x, y } = await computePosition(reference, node, {
        middleware: [offset(6), flip({ padding: 8 }), shift({ padding: 8 })],
        placement: "bottom-start",
        strategy: "fixed",
      });
      if (active) {
        setStyle({ left: x, position: "fixed", top: y });
      }
    };
    const cleanup = autoUpdate(reference, node, update);
    return () => {
      active = false;
      cleanup();
      setStyle(HIDDEN);
    };
  }, [editor, from, node, to]);

  return { ref: setNode, style };
};
