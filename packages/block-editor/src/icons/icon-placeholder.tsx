import type { LucideProps } from "lucide-react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Braces,
  Check,
  ChevronDown,
  ChevronRight,
  Code,
  Copy,
  ExternalLink,
  FileDown,
  FileText,
  FileUp,
  GripVertical,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link,
  Link2Off,
  List,
  ListOrdered,
  ListTodo,
  MessageSquareWarning,
  Minus,
  Pencil,
  Plus,
  Search,
  SquareCode,
  Strikethrough,
  Table,
  TextQuote,
  Trash2,
  Type,
  Underline,
} from "lucide-react";

const ICONS = {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Braces,
  Check,
  ChevronDown,
  ChevronRight,
  Code,
  Copy,
  ExternalLink,
  FileDown,
  FileText,
  FileUp,
  GripVertical,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link,
  Link2Off,
  List,
  ListOrdered,
  ListTodo,
  MessageSquareWarning,
  Minus,
  Pencil,
  Plus,
  Search,
  SquareCode,
  Strikethrough,
  Table,
  TextQuote,
  Trash2,
  Type,
  Underline,
};

type IconPlaceholderProps = LucideProps & {
  lucide: keyof typeof ICONS;
  tabler: string;
  hugeicons: string;
  phosphor: string;
  remixicon: string;
};

export const IconPlaceholder = ({
  lucide,
  tabler: _tabler,
  hugeicons: _hugeicons,
  phosphor: _phosphor,
  remixicon: _remixicon,
  ...props
}: IconPlaceholderProps) => {
  const Icon = ICONS[lucide];
  return <Icon {...props} />;
};
