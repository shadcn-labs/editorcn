import type { JSONContent } from "@tiptap/core";

export type TaskStatus = "backlog" | "todo" | "in-progress" | "done";

export type TaskPriority = "none" | "low" | "medium" | "high" | "urgent";

export interface Task {
  description: JSONContent;
  priority: TaskPriority;
  status: TaskStatus;
  title: string;
}

export interface TaskCardProps {
  className?: string;
  /** Short id shown in the header, like `ENG-142`. */
  id?: string;
  initialTask?: Partial<Task>;
  /** Called on every change to the title, status, priority or description. */
  onChange?: (task: Task) => void;
  placeholder?: string;
}
