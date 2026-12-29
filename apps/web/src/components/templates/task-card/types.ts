import type { JSONContent } from "@tiptap/core";

export type TaskStatus = "backlog" | "todo" | "in-progress" | "done";

export type TaskPriority = "none" | "low" | "medium" | "high" | "urgent";

export interface TaskPerson {
  avatar?: string;
  id: string;
  name: string;
}

export interface TaskLabel {
  /** Any CSS color, shown as a dot. */
  color: string;
  id: string;
  name: string;
}

export interface Task {
  assigneeId: string | null;
  description: JSONContent;
  labelIds: string[];
  priority: TaskPriority;
  status: TaskStatus;
  title: string;
}

export interface TaskCardProps {
  className?: string;
  /** Short id shown in the header, like `ENG-142`. */
  id?: string;
  initialTask?: Partial<Task>;
  /** Labels to choose from. The Labels menu is hidden without them. */
  labels?: TaskLabel[];
  /** Called on every change to the task. */
  onChange?: (task: Task) => void;
  /** People to assign. The Assignee menu is hidden without them. */
  people?: TaskPerson[];
  placeholder?: string;
}
