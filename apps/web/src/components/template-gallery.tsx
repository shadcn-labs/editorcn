import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/constants/routes";

const TEMPLATES = [
  {
    description:
      "A shared note page people edit together live, with named cursors, an avatar stack, a synced title and a share link.",
    name: "collaborative-notes",
    tags: ["Liveblocks", "Live cursors", "Block editor"],
    title: "Collaborative Notes",
  },
  {
    description:
      "Threaded comments with avatars, emoji reactions, replies, mentions, and an editor composer.",
    name: "comment-box",
    tags: ["Mentions", "Reactions", "Replies"],
    title: "Comment Box",
  },
  {
    description:
      "A contract clause with fill-in fields you add by typing [, a count of empty fields, and a Preview with the values filled in.",
    name: "contract-clause",
    tags: ["Fields", "Contracts", "Preview"],
    title: "Contract Clause",
  },
  {
    description:
      "A compose card with To, Subject, a formatted message body, and Send and Discard buttons.",
    name: "email-composer",
    tags: ["Email", "Links", "Lists"],
    title: "Email Composer",
  },
  {
    description:
      "A Notion-style page with a large title, a slash menu, drag handles to reorder blocks, task lists and toggles.",
    name: "note-page",
    tags: ["Block editor", "Slash menu", "Drag and drop"],
    title: "Note Page",
  },
  {
    description:
      "A drop-in textarea replacement for forms, with a label, error state, a small toolbar and a character counter.",
    name: "rich-text-field",
    tags: ["Forms", "Validation", "Character count"],
    title: "Rich Text Field",
  },
  {
    description:
      "A Google Docs-style page with a floating toolbar, tables, images, Markdown import and export, and word count.",
    name: "simple-document-editor",
    tags: ["Toolbar", "Tables", "Markdown"],
    title: "Simple Document Editor",
  },
  {
    description:
      "A help desk reply box with a Reply and Internal note switch, canned replies with the customer's name filled in, and Mod+Enter to send.",
    name: "support-reply",
    tags: ["Help desk", "Canned replies", "Internal notes"],
    title: "Support Reply",
  },
  {
    description:
      "A Linear-style task card with status, priority, assignee and label menus, a description with checklists, and checklist progress.",
    name: "task-card",
    tags: ["Checklist", "Status", "Priority"],
    title: "Task Card",
  },
] as const;

export const TemplateGallery = ({ exclude }: { exclude?: string }) => (
  <div className="not-prose mt-6 grid gap-4 sm:grid-cols-2">
    {TEMPLATES.filter((template) => template.name !== exclude).map(
      (template) => (
        <Link
          key={template.name}
          className="group flex flex-col rounded-xl border border-border/60 bg-muted/50 p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          href={`${ROUTES.DOCS_TEMPLATES}/${template.name}`}
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border/60 bg-card dark:bg-background/60">
            <iframe
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 h-[400%] w-[400%] origin-top-left scale-25 border-0"
              loading="lazy"
              src={`/preview/${template.name}`}
              tabIndex={-1}
              title={`${template.title} preview`}
            />
          </div>
          <div className="flex flex-1 flex-col gap-1.5 px-3 pt-3 pb-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">
                {template.title}
              </h3>
              <ArrowRightIcon
                aria-hidden
                className="size-4 text-muted-foreground transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
              />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {template.description}
            </p>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-1.5">
              {template.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-border/60 bg-background px-1.5 py-0.5 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Link>
      )
    )}
  </div>
);
