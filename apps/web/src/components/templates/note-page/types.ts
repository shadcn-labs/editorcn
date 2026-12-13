import type { JSONContent } from "@tiptap/core";

export interface Note {
  content: JSONContent;
  title: string;
}

export interface NotePageProps {
  className?: string;
  initialContent?: JSONContent;
  initialTitle?: string;
  onChange?: (note: Note) => void;
  placeholder?: string;
  titlePlaceholder?: string;
}
