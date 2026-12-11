"use client";

import { useOthers, useSelf } from "@liveblocks/react/suspense";
import { useState } from "react";

import { useTooltip } from "../ui/tooltip";
import { cn } from "../ui/utils";
import { getInitials } from "./user";
import type { CollaborationUser } from "./user";

export interface CollaboratorAvatarsProps {
  className?: string;
  max?: number;
  showSelf?: boolean;
}

const readUser = (presence: unknown): CollaborationUser | null => {
  const user = (presence as { user?: Partial<CollaborationUser> } | null)?.user;
  return user?.name && user.color
    ? { avatar: user.avatar, color: user.color, name: user.name }
    : null;
};

const Avatar = ({
  label,
  user,
}: {
  label: string;
  user: CollaborationUser;
}) => {
  const [failed, setFailed] = useState(false);
  const tooltip = useTooltip(label);
  return (
    <li
      {...tooltip}
      aria-label={label}
      className="ext-collaboration-avatar flex ec-ext-collaboration-avatar items-center justify-center"
      style={{ backgroundColor: user.color, borderColor: user.color }}
      tabIndex={0}
    >
      {user.avatar && !failed ? (
        <img
          alt=""
          className="size-full rounded-[inherit] object-cover"
          onError={() => setFailed(true)}
          src={user.avatar}
        />
      ) : (
        <span aria-hidden>{getInitials(user.name)}</span>
      )}
    </li>
  );
};

const Overflow = ({ names }: { names: string[] }) => {
  const label = names.join(", ");
  const tooltip = useTooltip(label);
  return (
    <li
      {...tooltip}
      aria-label={`${names.length} more: ${label}`}
      className="ext-collaboration-avatar ext-collaboration-overflow flex ec-ext-collaboration-avatar ec-ext-collaboration-overflow items-center justify-center"
      tabIndex={0}
    >
      +{names.length}
    </li>
  );
};

export const CollaboratorAvatars = ({
  className,
  max = 4,
  showSelf = true,
}: CollaboratorAvatarsProps) => {
  const self = useSelf((me) => readUser(me.presence));
  const others = useOthers((list) =>
    list.flatMap((other) => {
      const user = readUser(other.presence);
      return user ? [{ id: other.connectionId, user }] : [];
    })
  );

  const people = [
    ...(showSelf && self
      ? [{ id: -1, label: `${self.name} (you)`, user: self }]
      : []),
    ...others.map(({ id, user }) => ({ id, label: user.name, user })),
  ];
  const visible = people.slice(0, max);
  const hidden = people.slice(max);

  if (people.length === 0) {
    return null;
  }

  return (
    <ul
      aria-label="People in this document"
      className={cn(
        "ext-collaboration-avatars flex ec-ext-collaboration-avatars items-center",
        className
      )}
    >
      {visible.map(({ id, label, user }) => (
        <Avatar key={id} label={label} user={user} />
      ))}
      {hidden.length > 0 && (
        <Overflow names={hidden.map(({ label }) => label)} />
      )}
    </ul>
  );
};
