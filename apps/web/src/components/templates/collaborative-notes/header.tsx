"use client";

import { CollaboratorAvatars } from "@editorcn/extensions/collaboration";
import { useStatus } from "@liveblocks/react/suspense";
import { FileTextIcon, LinkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useNoteTitle } from "./title";

const LiveStatus = () => {
  const status = useStatus();
  const live = status === "connected";
  return (
    <span className="flex shrink-0 items-center gap-1.5" role="status">
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          live ? "bg-emerald-500" : "animate-pulse bg-amber-500"
        )}
      />
      {live ? "Live" : "Reconnecting…"}
    </span>
  );
};

export const Header = ({
  onShare,
  titlePlaceholder,
}: {
  onShare?: () => void;
  titlePlaceholder: string;
}) => {
  const title = useNoteTitle();
  return (
    <header className="flex min-h-9 items-center justify-between gap-3 px-2.5 pb-1 text-xs text-muted-foreground">
      <div className="flex min-w-0 items-center gap-1.5">
        <FileTextIcon aria-hidden className="size-3.5 shrink-0" />
        <span className="truncate font-medium text-foreground">
          {title.trim() || titlePlaceholder}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <LiveStatus />
        <CollaboratorAvatars className="hidden sm:flex" />
        {onShare && (
          <Button
            className="h-7 px-2"
            onClick={onShare}
            size="sm"
            variant="ghost"
          >
            <LinkIcon />
            Share
          </Button>
        )}
      </div>
    </header>
  );
};
