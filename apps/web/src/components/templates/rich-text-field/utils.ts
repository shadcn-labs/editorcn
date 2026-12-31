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
  // Null `rel` and `target` let "Open in new tab" set them per link.
  Link.configure({
    HTMLAttributes: { rel: null, target: null },
    openOnClick: false,
  }),
];

export const isSameContent = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

export const EMPTY_DOC = { content: [{ type: "paragraph" }], type: "doc" };
