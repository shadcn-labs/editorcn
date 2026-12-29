"use client";

import { CheckIcon, CircleUserRoundIcon, TagIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { Task, TaskLabel, TaskPerson } from "./types";
import { ITEM, PRIORITIES, STATUSES } from "./utils";

interface Option {
  icon: React.ReactNode;
  label: string;
  selected: boolean;
  value: string;
}

const Property = ({
  children,
  label,
  onSelect,
  options,
  value,
}: {
  children: React.ReactNode;
  label: string;
  onSelect: (value: string) => void;
  options: Option[];
  value: string;
}) => (
  <div className="flex min-w-0 items-center @xl:flex-col @xl:items-stretch @xl:gap-0.5">
    <span className="text-muted-foreground hidden px-2 text-xs @xl:block">
      {label}
    </span>
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${label}: ${value}`}
        className="border-border/60 hover:bg-muted focus-visible:ring-ring/50 data-[state=open]:bg-muted flex min-h-7 min-w-0 items-center gap-2 rounded-md border px-2 text-left text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 motion-reduce:transition-none @xl:min-h-8 @xl:border-transparent"
      >
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44 p-1">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            className={ITEM}
            onClick={() => onSelect(option.value)}
          >
            {option.icon}
            <span className="truncate">{option.label}</span>
            {option.selected && <CheckIcon className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
);

const PersonAvatar = ({ person }: { person: TaskPerson }) => (
  <Avatar className="size-4.5">
    {person.avatar && <AvatarImage alt="" src={person.avatar} />}
    <AvatarFallback className="text-[10px] font-medium">
      {person.name.charAt(0)}
    </AvatarFallback>
  </Avatar>
);

const Dot = ({ color }: { color: string }) => (
  <span
    aria-hidden
    className="size-2 shrink-0 rounded-full"
    style={{ backgroundColor: color }}
  />
);

const UNASSIGNED = "";

export const Properties = ({
  labels,
  onChange,
  people,
  task,
}: {
  labels: TaskLabel[];
  onChange: (patch: Partial<Omit<Task, "description">>) => void;
  people: TaskPerson[];
  task: Omit<Task, "description">;
}) => {
  const status = STATUSES.find((item) => item.value === task.status);
  const priority = PRIORITIES.find((item) => item.value === task.priority);
  const assignee = people.find((person) => person.id === task.assigneeId);
  const active = labels.filter((label) => task.labelIds.includes(label.id));

  return (
    <div className="border-border/60 flex flex-wrap gap-1.5 border-t p-3 @xl:w-48 @xl:shrink-0 @xl:flex-col @xl:flex-nowrap @xl:gap-3 @xl:border-t-0 @xl:border-l">
      <Property
        label="Status"
        onSelect={(value) => onChange({ status: value as Task["status"] })}
        options={STATUSES.map(({ Icon, className, label, value }) => ({
          icon: <Icon className={className} />,
          label,
          selected: value === task.status,
          value,
        }))}
        value={status?.label ?? ""}
      >
        {status && <status.Icon className={`size-4 ${status.className}`} />}
        <span className="truncate">{status?.label}</span>
      </Property>
      <Property
        label="Priority"
        onSelect={(value) => onChange({ priority: value as Task["priority"] })}
        options={PRIORITIES.map(({ Icon, className, label, value }) => ({
          icon: <Icon className={className} />,
          label,
          selected: value === task.priority,
          value,
        }))}
        value={priority?.label ?? ""}
      >
        {priority && (
          <priority.Icon className={`size-4 ${priority.className}`} />
        )}
        <span className="truncate">{priority?.label}</span>
      </Property>
      {people.length > 0 && (
        <Property
          label="Assignee"
          onSelect={(value) => onChange({ assigneeId: value || null })}
          options={[
            {
              icon: <CircleUserRoundIcon className="text-muted-foreground" />,
              label: "Unassigned",
              selected: !assignee,
              value: UNASSIGNED,
            },
            ...people.map((person) => ({
              icon: <PersonAvatar person={person} />,
              label: person.name,
              selected: person.id === assignee?.id,
              value: person.id,
            })),
          ]}
          value={assignee?.name ?? "Unassigned"}
        >
          {assignee ? (
            <PersonAvatar person={assignee} />
          ) : (
            <CircleUserRoundIcon className="text-muted-foreground size-4" />
          )}
          <span className="truncate">{assignee?.name ?? "Unassigned"}</span>
        </Property>
      )}
      {labels.length > 0 && (
        <Property
          label="Labels"
          onSelect={(value) =>
            onChange({
              labelIds: task.labelIds.includes(value)
                ? task.labelIds.filter((id) => id !== value)
                : [...task.labelIds, value],
            })
          }
          options={labels.map((label) => ({
            icon: <Dot color={label.color} />,
            label: label.name,
            selected: task.labelIds.includes(label.id),
            value: label.id,
          }))}
          value={active.map((label) => label.name).join(", ") || "None"}
        >
          {active.length > 0 ? (
            <span className="flex min-w-0 flex-wrap gap-x-3 gap-y-1 py-1">
              {active.map((label) => (
                <span key={label.id} className="flex items-center gap-1.5">
                  <Dot color={label.color} />
                  {label.name}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-muted-foreground flex items-center gap-2">
              <TagIcon className="size-4" />
              Add label
            </span>
          )}
        </Property>
      )}
    </div>
  );
};
