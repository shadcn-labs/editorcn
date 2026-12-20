import { getMarkRange } from "@tiptap/core";
import type { Editor } from "@tiptap/core";
import type { Mark, MarkType } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";
import type { EditorState } from "@tiptap/pm/state";

// Keep identical to the copy in the other editor package; a test checks this.

export interface LinkRange {
  from: number;
  to: number;
}

export interface LinkDetails extends LinkRange {
  href: string;
  newTab: boolean;
}

export interface LinkFormTarget extends LinkRange {
  existing: boolean;
  href: string;
  newTab: boolean;
  text: string;
  textEditable: boolean;
}

export interface LinkInput {
  href: string;
  newTab: boolean;
  text: string;
}

const NEW_TAB_REL = "noopener noreferrer";
const SCHEME = /^([a-z][a-z\d+.-]*):(.*)$/i;
const BLOCKED_SCHEMES = new Set(["data", "file", "javascript", "vbscript"]);
const RELATIVE = /^(?:[/#?]|\.{1,2}\/)/;
const EMAIL = /^[^\s@/:?#]+@[^\s@/:?#]+\.[^\s@/:?#]+$/;
const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const DOMAIN = /^(?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z][a-z\d-]*[a-z\d]$/i;

const isHostname = (hostname: string) =>
  hostname === "localhost" ||
  IPV4.test(hostname) ||
  hostname.startsWith("[") ||
  DOMAIN.test(hostname);

const parseUrl = (value: string) => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

/** Turns typed input into an href, or `null` when it isn't a usable link. */
export const normalizeLinkHref = (input: string): string | null => {
  const value = input.trim();
  if (!value || /\s/.test(value)) {
    return null;
  }
  if (RELATIVE.test(value)) {
    return value;
  }
  const scheme = SCHEME.exec(value);
  // `localhost:3000` and `example.com:8080` are hosts with a port, not schemes.
  if (scheme && !/^\d/.test(scheme[2] ?? "")) {
    const name = (scheme[1] ?? "").toLowerCase();
    if (BLOCKED_SCHEMES.has(name) || !scheme[2]) {
      return null;
    }
    if (name === "http" || name === "https") {
      return parseUrl(value)?.hostname ? value : null;
    }
    return value;
  }
  if (EMAIL.test(value)) {
    return `mailto:${value}`;
  }
  const url = parseUrl(`https://${value}`);
  return url && isHostname(url.hostname) ? `https://${value}` : null;
};

export const getLinkType = (editor: Editor): MarkType | null =>
  editor.schema.marks.link ?? null;

export const hasForcedLinkTarget = (editor: Editor) => {
  const link = editor.extensionManager.extensions.find(
    (extension) => extension.name === "link"
  );
  const attributes = (
    link?.options as { HTMLAttributes?: { target?: unknown } }
  )?.HTMLAttributes;
  return Boolean(attributes?.target);
};

const toDetails = (mark: Mark, range: LinkRange): LinkDetails => ({
  from: range.from,
  href: typeof mark.attrs.href === "string" ? mark.attrs.href : "",
  newTab: mark.attrs.target === "_blank",
  to: range.to,
});

export const getLinkAt = (editor: Editor, pos: number): LinkDetails | null => {
  const type = getLinkType(editor);
  const { doc } = editor.state;
  if (!type || pos < 0 || pos > doc.content.size) {
    return null;
  }
  const mark = doc.nodeAt(pos)?.marks.find((item) => item.type === type);
  if (!mark) {
    return null;
  }
  const range = getMarkRange(doc.resolve(pos), type, mark.attrs);
  return range ? toDetails(mark, range) : null;
};

export const getCaretLink = (editor: Editor): LinkDetails | null => {
  const type = getLinkType(editor);
  const { selection, storedMarks } = editor.state;
  if (!type || !selection.empty) {
    return null;
  }
  const marks = storedMarks ?? selection.$from.marks();
  const mark = marks.find((item) => item.type === type);
  if (!mark) {
    return null;
  }
  const range = getMarkRange(selection.$from, type, mark.attrs);
  return range ? toDetails(mark, range) : null;
};

const isPlainText = (state: EditorState, { from, to }: LinkRange) => {
  const $from = state.doc.resolve(from);
  const $to = state.doc.resolve(to);
  if (!$from.sameParent($to) || !$from.parent.isTextblock) {
    return false;
  }
  let plain = true;
  state.doc.nodesBetween(from, to, (node) => {
    if (node.isInline && !node.isText) {
      plain = false;
    }
  });
  return plain;
};

export const getLinkFormTarget = (
  editor: Editor,
  link?: LinkDetails | null
): LinkFormTarget => {
  const { state } = editor;
  const target = link ?? getCaretLink(editor);
  const range: LinkRange = target ?? {
    from: state.selection.from,
    to: state.selection.to,
  };
  const attrs = target
    ? null
    : (editor.getAttributes("link") as { href?: unknown; target?: unknown });
  return {
    existing: Boolean(target) || typeof attrs?.href === "string",
    from: range.from,
    href: target?.href ?? (typeof attrs?.href === "string" ? attrs.href : ""),
    newTab: target?.newTab ?? attrs?.target === "_blank",
    text: state.doc.textBetween(range.from, range.to, " "),
    textEditable: isPlainText(state, range),
    to: range.to,
  };
};

interface LinkAttributes {
  href: string;
  rel?: string | null;
  target?: string | null;
}

const linkAttributes = (
  editor: Editor,
  { href, newTab }: Pick<LinkInput, "href" | "newTab">
): LinkAttributes =>
  hasForcedLinkTarget(editor)
    ? { href }
    : {
        href,
        rel: newTab ? NEW_TAB_REL : null,
        target: newTab ? "_blank" : null,
      };

interface LinkCommands {
  setLink: (attributes: LinkAttributes) => boolean;
}

export const applyLink = (
  editor: Editor,
  range: LinkRange,
  input: LinkInput
): boolean => {
  const type = getLinkType(editor);
  const attributes = linkAttributes(editor, input);
  if (!type || !(editor.can() as unknown as LinkCommands).setLink(attributes)) {
    return false;
  }
  const { state } = editor;
  const current = state.doc.textBetween(range.from, range.to, " ");
  const text = input.text.trim() ? input.text : "";
  const replace =
    range.from === range.to ||
    (text !== "" && text !== current && isPlainText(state, range));

  return editor
    .chain()
    .focus()
    .command(({ tr }) => {
      let end = range.to;
      if (replace) {
        const $from = tr.doc.resolve(range.from);
        const base =
          range.from === range.to
            ? (state.storedMarks ?? $from.marks())
            : (tr.doc.nodeAt(range.from)?.marks ?? $from.marks());
        const node = state.schema.text(text || input.href, [
          ...base.filter((mark) => mark.type !== type),
          type.create(attributes),
        ]);
        tr.replaceWith(range.from, range.to, node);
        end = range.from + node.nodeSize;
      } else {
        tr.removeMark(range.from, range.to, type);
        tr.addMark(range.from, range.to, type.create(attributes));
      }
      tr.setSelection(TextSelection.create(tr.doc, end));
      tr.removeStoredMark(type);
      tr.setMeta("preventAutolink", true);
      return true;
    })
    .run();
};

export const removeLink = (editor: Editor, range: LinkRange): boolean => {
  const type = getLinkType(editor);
  if (!type) {
    return false;
  }
  return editor
    .chain()
    .focus()
    .command(({ tr }) => {
      tr.removeMark(range.from, range.to, type);
      tr.setMeta("preventAutolink", true);
      return true;
    })
    .run();
};

const isBlockedHref = (href: string) => {
  try {
    const { protocol } = new URL(href, window.location.href);
    return BLOCKED_SCHEMES.has(protocol.slice(0, -1));
  } catch {
    return true;
  }
};

export const openLinkHref = (href: string) => {
  if (isBlockedHref(href)) {
    return;
  }
  window.open(href, "_blank", "noopener,noreferrer");
};

// Listeners are kept per editor so editors on one page never open each other's form.
const formRequests = new WeakMap<Editor, Set<() => void>>();

export const onLinkFormRequest = (editor: Editor, listener: () => void) => {
  const listeners = formRequests.get(editor) ?? new Set();
  listeners.add(listener);
  formRequests.set(editor, listeners);
  return () => {
    listeners.delete(listener);
  };
};

export const requestLinkForm = (editor: Editor) => {
  const listeners = formRequests.get(editor);
  if (!listeners?.size) {
    return false;
  }
  for (const listener of listeners) {
    listener();
  }
  return true;
};
