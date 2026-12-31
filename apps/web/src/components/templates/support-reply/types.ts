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
  avatar?: string;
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
  /** The message being answered, shown above the reply. */
  lastMessage?: { text: string; time?: string };
  onSend?: (message: SupportMessage) => Promise<void> | void;
}
