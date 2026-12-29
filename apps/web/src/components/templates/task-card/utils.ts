import type { JSONContent } from "@tiptap/core";
import { Link } from "@tiptap/extension-link";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import { StarterKit } from "@tiptap/starter-kit";
import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  CircleIcon,
  MinusIcon,
  OctagonAlertIcon,
  SignalHighIcon,
  SignalLowIcon,
  SignalMediumIcon,
} from "lucide-react";

import type { TaskPriority, TaskStatus } from "./types";

export const STARTER_KIT = StarterKit.configure({
  heading: false,
  horizontalRule: false,
  link: false,
});

// Server-safe: pass these to the Static Renderer or generateHTML().
export const TASK_EXTENSIONS = [
  STARTER_KIT,
  Link.configure({ openOnClick: false }),
  TaskList.configure({ HTMLAttributes: { class: "rte-task-list" } }),
  TaskItem.configure({ nested: true }),
];

export const STATUSES: {
  className: string;
  Icon: typeof CircleIcon;
  label: string;
  value: TaskStatus;
}[] = [
  {
    Icon: CircleDashedIcon,
    className: "text-muted-foreground",
    label: "Backlog",
    value: "backlog",
  },
  {
    Icon: CircleIcon,
    className: "text-foreground",
    label: "Todo",
    value: "todo",
  },
  {
    Icon: CircleDotIcon,
    className: "text-amber-500",
    label: "In progress",
    value: "in-progress",
  },
  {
    Icon: CircleCheckIcon,
    className: "text-indigo-500",
    label: "Done",
    value: "done",
  },
];

export const PRIORITIES: {
  className: string;
  Icon: typeof CircleIcon;
  label: string;
  value: TaskPriority;
}[] = [
  {
    Icon: MinusIcon,
    className: "text-muted-foreground",
    label: "No priority",
    value: "none",
  },
  {
    Icon: SignalLowIcon,
    className: "text-foreground",
    label: "Low",
    value: "low",
  },
  {
    Icon: SignalMediumIcon,
    className: "text-foreground",
    label: "Medium",
    value: "medium",
  },
  {
    Icon: SignalHighIcon,
    className: "text-foreground",
    label: "High",
    value: "high",
  },
  {
    Icon: OctagonAlertIcon,
    className: "text-orange-500",
    label: "Urgent",
    value: "urgent",
  },
];

/** Counts the checklist items in a description, and how many are ticked. */
export const countChecklist = (node: JSONContent) => {
  let done = 0;
  let total = 0;
  const walk = (current: JSONContent) => {
    if (current.type === "taskItem") {
      total += 1;
      if (current.attrs?.checked) {
        done += 1;
      }
    }
    for (const child of current.content ?? []) {
      walk(child);
    }
  };
  walk(node);
  return { done, total };
};

export const ITEM =
  "rounded-md py-1 text-[13px] [&_svg:not([class*='size-'])]:size-3.5";
