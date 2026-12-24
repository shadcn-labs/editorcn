import type { JSONContent } from "@tiptap/core";

export interface CannedReply {
  id: string;
  title: string;
  /**
   * Plain text, with a blank line between paragraphs. `{{first_name}}` and
   * `{{name}}` are swapped for the customer's name when it's inserted.
   */
  text: string;
}

export interface Customer {
  email?: string;
  name: string;
}

export interface SupportMessage {
  content: JSONContent;
  /** True for an internal note, which only your team sees. */
  internal: boolean;
}

export interface SupportReplyProps {
  cannedReplies?: CannedReply[];
  className?: string;
  customer: Customer;
  onSend?: (message: SupportMessage) => Promise<void> | void;
}
