import Link from "next/link";

import { LINK } from "@/constants/links";
import { ROUTES } from "@/constants/routes";
import { TOOLS } from "@/lib/tools";

const COLUMNS: { links: { href: string; label: string }[]; title: string }[] = [
  {
    links: [
      { href: ROUTES.DOCS_GETTING_STARTED, label: "Getting started" },
      { href: ROUTES.DOCS_EDITOR, label: "Toolbar editor" },
      { href: ROUTES.DOCS_BLOCK_EDITOR, label: "Block editor" },
      { href: ROUTES.DOCS_TEMPLATES, label: "Templates" },
      { href: ROUTES.PLAYGROUND, label: "Playground" },
      { href: LINK.PRO, label: "editorcn pro" },
    ],
    title: "Product",
  },
  {
    links: [
      { href: `${ROUTES.DOCS_EXTENSIONS}/markdown`, label: "Markdown" },
      { href: `${ROUTES.DOCS_EXTENSIONS}/table`, label: "Table" },
      { href: `${ROUTES.DOCS_EXTENSIONS}/code-block`, label: "Code block" },
      { href: `${ROUTES.DOCS_EXTENSIONS}/mention`, label: "Mention" },
      { href: `${ROUTES.DOCS_EXTENSIONS}/ai`, label: "AI" },
      {
        href: `${ROUTES.DOCS_EXTENSIONS}/collaboration`,
        label: "Collaboration",
      },
      { href: ROUTES.DOCS_EXTENSIONS, label: "All extensions" },
    ],
    title: "Extensions",
  },
  {
    links: [
      {
        href: `${ROUTES.BLOG}/tiptap-nextjs-tailwind`,
        label: "Tiptap with Next.js",
      },
      { href: `${ROUTES.BLOG}/shadcn-tiptap`, label: "shadcn Tiptap" },
      {
        href: `${ROUTES.BLOG}/shadcn-markdown-editor`,
        label: "shadcn markdown editor",
      },
      {
        href: `${ROUTES.BLOG}/notion-style-editor-react`,
        label: "Notion-style editor",
      },
      {
        href: `${ROUTES.BLOG}/tiptap-image-upload`,
        label: "Tiptap image upload",
      },
      { href: ROUTES.BLOG, label: "All posts" },
    ],
    title: "Guides",
  },
  {
    links: [
      ...TOOLS.map((tool) => ({
        href: `${ROUTES.TOOLS}/${tool.slug}`,
        label: tool.title.replace(/ Converter$/, ""),
      })),
      { href: ROUTES.DOCS_CHANGELOG, label: "Changelog" },
      { href: ROUTES.SPONSOR, label: "Sponsor" },
    ],
    title: "Tools and more",
  },
];

export const FooterNav = () => (
  <nav
    aria-label="Footer"
    className="container grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-4"
  >
    {COLUMNS.map((column) => (
      <div key={column.title}>
        <h2 className="text-sm font-medium text-foreground">{column.title}</h2>
        <ul className="mt-3 flex flex-col gap-0.5">
          {column.links.map((link) => (
            <li key={link.href}>
              <Link
                className="-mx-1 inline-block rounded-md px-1 py-1 text-sm text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
                href={link.href}
                prefetch={false}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </nav>
);
