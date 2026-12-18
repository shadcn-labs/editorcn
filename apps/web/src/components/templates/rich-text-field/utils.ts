import { Link } from "@tiptap/extension-link";
import { StarterKit } from "@tiptap/starter-kit";

export const STARTER_KIT = StarterKit.configure({
  blockquote: false,
  code: false,
  codeBlock: false,
  heading: false,
  horizontalRule: false,
  link: false,
  strike: false,
  trailingNode: false,
  underline: false,
});

// Server-safe: pass these to the Static Renderer or generateHTML().
export const FIELD_EXTENSIONS = [
  STARTER_KIT,
  // The link menu shows Open, so clicks edit. `rel` and `target` follow the
  // "Open in new tab" option instead of forcing every link into a new tab.
  Link.configure({
    HTMLAttributes: { rel: null, target: null },
    openOnClick: false,
  }),
];

export const isSameContent = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

export const EMPTY_DOC = { content: [{ type: "paragraph" }], type: "doc" };
