import type { JSONContent } from "@tiptap/core";

export interface RichTextFieldProps {
  className?: string;
  defaultValue?: JSONContent;
  description?: string;
  disabled?: boolean;
  error?: string;
  id?: string;
  invalid?: boolean;
  label: string;
  maxLength?: number;
  onBlur?: () => void;
  onChange?: (value: JSONContent) => void;
  placeholder?: string;
  value?: JSONContent;
}
