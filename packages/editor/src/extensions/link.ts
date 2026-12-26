import TipTapLink from "@tiptap/extension-link";

// `rel` and `target` are null so the link form's "Open in new tab" option sets them per link.
export const Link = TipTapLink.configure({
  HTMLAttributes: { rel: null, target: null },
  defaultProtocol: "https",
  openOnClick: false,
});
