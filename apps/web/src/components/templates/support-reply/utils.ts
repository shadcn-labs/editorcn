import type { JSONContent } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";

import type { CannedReply, Customer } from "./types";

export const STARTER_KIT = StarterKit.configure({
  codeBlock: false,
  heading: false,
  horizontalRule: false,
});

/** Turns a canned reply into paragraphs, with the customer's name filled in. */
export const cannedToContent = (
  reply: CannedReply,
  customer: Customer
): JSONContent[] => {
  const firstName = customer.name.trim().split(/\s+/)[0] ?? "";
  const text = reply.text.replaceAll(/\{\{(first_name|name)\}\}/g, (_, token) =>
    token === "name" ? customer.name : firstName
  );
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => ({
      content: [{ text: paragraph, type: "text" }],
      type: "paragraph",
    }));
};

export const ITEM =
  "rounded-md py-1.5 text-[13px] [&_svg:not([class*='size-'])]:size-3.5";
