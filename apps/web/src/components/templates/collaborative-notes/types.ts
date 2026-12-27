import type {
  CollaborationRoomProps,
  CollaborationUser,
} from "@editorcn/extensions/collaboration";
import type { Content } from "@tiptap/core";

type RoomOptions<T = CollaborationRoomProps> = T extends unknown
  ? Omit<T, "children" | "fallback" | "user">
  : never;

export type CollaborativeNotesProps = RoomOptions & {
  className?: string;
  initialContent?: Content;
  onShare?: () => void;
  placeholder?: string;
  titlePlaceholder?: string;
  user?: CollaborationUser;
};
