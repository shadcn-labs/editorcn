"use client";

import type { JSONContent } from "@tiptap/core";
import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BlockEditorPreview } from "@/components/block-editor-preview";
import { CollaborativeNotesDemo } from "@/components/collaborative-notes-demo";
import { EditorPreview } from "@/components/editor-preview";
import { RegistryCode } from "@/components/registry-code";
import { CommentBox } from "@/components/templates/comment-box";
import { ContractClause } from "@/components/templates/contract-clause";
import { EmailComposer } from "@/components/templates/email-composer";
import { NotePage } from "@/components/templates/note-page";
import { RichTextField } from "@/components/templates/rich-text-field";
import { SimpleDocumentEditor } from "@/components/templates/simple-document-editor";
import { SupportReply } from "@/components/templates/support-reply";
import { TaskCard } from "@/components/templates/task-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=96&h=96&fit=crop&crop=faces&auto=format&q=80`;

const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const text = (value: string, mark?: string) => ({
  marks: mark ? [{ type: mark }] : undefined,
  text: value,
  type: "text",
});

const doc = (...content: ReturnType<typeof text>[]) => ({
  content: [{ content, type: "paragraph" }],
  type: "doc",
});

const DEMO_COMMENTS = [
  {
    author: {
      avatar: photo("1494790108377-be9c29b29330"),
      description: "Product designer",
      id: "maya",
      name: "Maya Lindqvist",
    },
    content: doc(
      text("The new toolbar feels much lighter. Can we get a "),
      text("table shortcut", "bold"),
      text(" in the next release?")
    ),
    createdAt: ago(180),
    id: "c1",
    reactions: [
      { count: 3, emoji: "👍" },
      { count: 1, emoji: "🎉", reacted: true },
    ],
    replies: [
      {
        author: {
          avatar: photo("1500648767791-00dcc994a43e"),
          description: "Frontend engineer",
          id: "leo",
          name: "Leo Fischer",
        },
        content: doc(text("+1, tables are the main thing I'm missing.")),
        createdAt: ago(150),
        id: "c1-r1",
        reactions: [{ count: 2, emoji: "👍" }],
      },
      {
        author: {
          avatar: photo("1534528741775-53994a69daeb"),
          id: "you",
          name: "Sofia Martins",
        },
        content: doc(
          text("@Leo Fischer "),
          text("same here", "italic"),
          text(". Happy to help test it.")
        ),
        createdAt: ago(40),
        id: "c1-r2",
      },
    ],
  },
  {
    author: {
      avatar: photo("1507003211169-0a1dd7228f2d"),
      description: "Engineering manager",
      id: "daniel",
      name: "Daniel Ortiz",
    },
    content: doc(
      text("Agreed. I'd also love "),
      text("Mod+Shift+T", "code"),
      text(" to insert a 3×3 table so we skip the dialog.")
    ),
    createdAt: ago(95),
    id: "c2",
    reactions: [{ count: 2, emoji: "👀" }],
  },
  {
    author: {
      avatar: photo("1438761681033-6461ffad8d80"),
      description: "Product manager",
      id: "priya",
      name: "Priya Raman",
    },
    content: doc(
      text("Added it to the roadmap. I'll share a draft by "),
      text("Friday", "italic"),
      text(".")
    ),
    createdAt: ago(12),
    id: "c3",
  },
];

const DEMO_EMAIL = {
  content: [
    { content: [text("Hi Maya,")], type: "paragraph" },
    {
      content: [
        text("Thanks for trying editorcn. Your trial includes "),
        text("every template", "bold"),
        text(", and here are a few things to try first:"),
      ],
      type: "paragraph",
    },
    {
      content: [
        "Install the comment box",
        "Add a toolbar",
        "Share a draft",
      ].map((item) => ({
        content: [{ content: [text(item)], type: "paragraph" }],
        type: "listItem",
      })),
      type: "bulletList",
    },
    { content: [text("Best, Sofia")], type: "paragraph" },
  ],
  type: "doc",
};

const DEMO_NOTE = {
  content: [
    {
      content: [
        text("Notes from Monday's planning call. Type "),
        text("/", "code"),
        text(" on a new line to add a block, or drag the handle to move one."),
      ],
      type: "paragraph",
    },
    { attrs: { level: 2 }, content: [text("Decisions")], type: "heading" },
    {
      content: [
        "Ship the note page template this week",
        "Keep the free version to one page, no sidebar",
      ].map((item) => ({
        content: [{ content: [text(item)], type: "paragraph" }],
        type: "listItem",
      })),
      type: "bulletList",
    },
    { attrs: { level: 2 }, content: [text("Next steps")], type: "heading" },
    {
      content: [
        ["Write the docs page", true],
        ["Record a short demo", false],
        ["Share it in the changelog", false],
      ].map(([item, checked]) => ({
        attrs: { checked },
        content: [{ content: [text(item as string)], type: "paragraph" }],
        type: "taskItem",
      })),
      type: "taskList",
    },
    {
      content: [text("Ship small, then listen.", "italic")],
      type: "blockquote",
    },
  ],
  type: "doc",
};

const DEMO_DESCRIPTION = {
  content: [
    {
      content: [
        text("A "),
        text("rich text editor", "bold"),
        text(
          " for React that installs with the shadcn CLI and lands in your project as code you own."
        ),
      ],
      type: "paragraph",
    },
  ],
  type: "doc",
};

const RichTextFieldDemo = ({ className }: { className?: string }) => {
  const [value, setValue] = useState<JSONContent>(DEMO_DESCRIPTION);
  const [error, setError] = useState<string>();

  return (
    <form
      className={cn(
        "mx-auto flex w-full max-w-md flex-col justify-center gap-4 px-4 sm:px-0",
        className
      )}
      onSubmit={(event) => {
        event.preventDefault();
        if (!JSON.stringify(value).includes('"text"')) {
          setError("Add a short description.");
          return;
        }
        toast.success("Description saved");
      }}
    >
      <RichTextField
        description="Shown on the product page."
        error={error}
        label="Description"
        maxLength={280}
        onChange={(next) => {
          setValue(next);
          setError(undefined);
        }}
        value={value}
      />
      <Button className="self-end" size="sm" type="submit">
        Save
      </Button>
    </form>
  );
};

const paragraph = (...content: Record<string, unknown>[]) => ({
  content,
  type: "paragraph",
});

const field = (id: string, label: string) => ({
  attrs: { id, label },
  type: "field",
});

const DEMO_FIELDS = [
  { id: "client", label: "Client name", value: "Northwind Traders" },
  { id: "provider", label: "Provider name", value: "Acme Studio" },
  { id: "fee", label: "Monthly fee", value: "$4,500" },
  { id: "notice", label: "Notice period", value: "" },
];

const DEMO_CLAUSE = {
  content: [
    paragraph(
      text("This agreement is between "),
      field("client", "Client name"),
      text(' ("Client") and '),
      field("provider", "Provider name"),
      text(' ("Provider"). Client pays Provider '),
      field("fee", "Monthly fee"),
      text(" each month, due within 14 days of each invoice.")
    ),
    paragraph(
      text("Either party may end this agreement with "),
      field("notice", "Notice period"),
      text(" written notice.")
    ),
  ],
  type: "doc",
};

const taskItem = (checked: boolean, value: string) => ({
  attrs: { checked },
  content: [{ content: [text(value)], type: "paragraph" }],
  type: "taskItem",
});

const DEMO_TASK = {
  content: [
    {
      content: [
        text(
          "Customers on Safari lose their cart when they sign in at checkout. Repro on 17.4 and later."
        ),
      ],
      type: "paragraph",
    },
    {
      content: [
        taskItem(true, "Reproduce on Safari 17.4"),
        taskItem(true, "Find where the session cookie is dropped"),
        taskItem(false, "Ship the fix behind a flag"),
        taskItem(false, "Confirm with the two reporting customers"),
      ],
      type: "taskList",
    },
  ],
  type: "doc",
};

const DEMO_PEOPLE = [
  {
    avatar: photo("1500648767791-00dcc994a43e"),
    id: "leo",
    name: "Leo Fischer",
  },
  {
    avatar: photo("1438761681033-6461ffad8d80"),
    id: "priya",
    name: "Priya Raman",
  },
  {
    avatar: photo("1507003211169-0a1dd7228f2d"),
    id: "daniel",
    name: "Daniel Ortiz",
  },
];

const DEMO_LABELS = [
  { color: "#f43f5e", id: "bug", name: "Bug" },
  { color: "#8b5cf6", id: "checkout", name: "Checkout" },
  { color: "#0ea5e9", id: "safari", name: "Safari" },
];

const DEMO_CANNED = [
  {
    id: "refund",
    text: "Hi {{first_name}},\n\nI've sent your refund. It usually shows on your statement within 5 to 10 business days.\n\nThanks for your patience!",
    title: "Refund sent",
  },
  {
    id: "more-info",
    text: "Hi {{first_name}},\n\nThanks for reaching out. Could you send a screenshot of what you see, and the browser you're using? That will help me find the cause quickly.",
    title: "Ask for details",
  },
  {
    id: "fixed",
    text: "Hi {{first_name}},\n\nGood news: we've shipped a fix for this. Refresh the page and it should work again. Let me know if it doesn't!",
    title: "Bug fixed",
  },
];

const DEMOS = {
  "collaborative-notes": (className?: string) => (
    <CollaborativeNotesDemo className={className ?? "mx-auto max-w-3xl"} />
  ),
  "comment-box": (className?: string) => (
    <CommentBox
      className={className}
      currentUser={{
        avatar: photo("1534528741775-53994a69daeb"),
        id: "you",
        name: "Sofia Martins",
      }}
      initialComments={DEMO_COMMENTS}
    />
  ),
  "contract-clause": (className?: string) => (
    <ContractClause
      className={className ?? "mx-auto max-w-2xl"}
      fields={DEMO_FIELDS}
      initialContent={DEMO_CLAUSE}
      title="Payment and term"
    />
  ),
  "email-composer": (className?: string) => (
    <EmailComposer
      className={className ?? "mx-auto max-w-2xl"}
      initialContent={DEMO_EMAIL}
      initialSubject="Your editorcn trial"
      initialTo="maya@example.com"
      onSend={({ to }) => {
        toast.success(`Message sent to ${to}`);
      }}
    />
  ),
  "full-block-editor": (className?: string) => (
    <BlockEditorPreview className={className} />
  ),
  "full-editor": () => <EditorPreview />,
  "note-page": (className?: string) => (
    <NotePage
      className={className ?? "mx-auto max-w-3xl"}
      initialContent={DEMO_NOTE}
      initialTitle="Q4 planning"
    />
  ),
  "rich-text-field": (className?: string) => (
    <RichTextFieldDemo className={className} />
  ),
  "simple-document-editor": (className?: string) => (
    <SimpleDocumentEditor
      className={className}
      collaborators={[
        { name: "Ava Thompson", src: photo("1494790108377-be9c29b29330") },
        { name: "Noah Kim", src: photo("1507003211169-0a1dd7228f2d") },
        { name: "Lena Novak", src: photo("1438761681033-6461ffad8d80") },
      ]}
      onShare={async () => {
        try {
          await navigator.clipboard.writeText(globalThis.location.href);
          toast.success("Link copied");
        } catch {
          toast.error("Couldn't copy the link");
        }
      }}
    />
  ),
  "support-reply": (className?: string) => (
    <SupportReply
      cannedReplies={DEMO_CANNED}
      className={className ?? "mx-auto max-w-2xl"}
      customer={{
        avatar: photo("1494790108377-be9c29b29330"),
        email: "maya@northwind.com",
        name: "Maya Lindqvist",
      }}
      lastMessage={{
        text: "I was charged twice for my December invoice. Could you refund the second payment?",
        time: "12 minutes ago",
      }}
      onSend={({ internal }) => {
        toast.success(internal ? "Note added" : "Reply sent to Maya");
      }}
    />
  ),
  "task-card": (className?: string) => (
    <TaskCard
      className={className ?? "mx-auto max-w-3xl"}
      id="ENG-142"
      initialTask={{
        assigneeId: "leo",
        description: DEMO_TASK,
        labelIds: ["bug", "checkout"],
        priority: "high",
        status: "in-progress",
        title: "Cart is cleared after signing in on Safari",
      }}
      labels={DEMO_LABELS}
      people={DEMO_PEOPLE}
    />
  ),
};

export type TemplateName = keyof typeof DEMOS;

export const TemplateDemo = ({
  className,
  name,
}: {
  className?: string;
  name: string;
}) =>
  Object.hasOwn(DEMOS, name)
    ? DEMOS[name as TemplateName](className)
    : notFound();

const usePreviewHref = (name: string) => {
  const [search, setSearch] = useState("");
  useEffect(() => {
    setSearch(globalThis.location.search);
  }, []);
  return `/preview/${name}${search}`;
};

export const TemplateShowcase = ({ name }: { name: TemplateName }) => {
  const previewHref = usePreviewHref(name);
  return (
    <Tabs defaultValue="preview" className="mt-6">
      <div className="flex items-center justify-between gap-2">
        <TabsList>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        <Button asChild size="sm" variant="ghost">
          <Link href={previewHref} target="_blank">
            <ExternalLinkIcon />
            Open in new tab
          </Link>
        </Button>
      </div>
      <TabsContent value="preview" className="pt-4">
        <div className="rounded-xl border border-border/60 bg-card p-4 sm:p-8">
          {DEMOS[name]()}
        </div>
      </TabsContent>
      <TabsContent value="code" className="pt-4">
        <RegistryCode name={name} />
      </TabsContent>
    </Tabs>
  );
};
