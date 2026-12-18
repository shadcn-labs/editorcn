import TipTapLink from "@tiptap/extension-link";

/**
 * `@tiptap/extension-link` with editorcn's defaults. Clicking a link while
 * editing places the caret instead of navigating; the link hover card has an
 * Open action. `target` and `rel` are set per link by the link form's
 * "Open in new tab" toggle. Mod+K is handled by the link menu that
 * `RichTextEditor.Content` renders, so it only affects the focused editor.
 */
export const Link = TipTapLink.configure({
  HTMLAttributes: { rel: null, target: null },
  defaultProtocol: "https",
  openOnClick: false,
});
