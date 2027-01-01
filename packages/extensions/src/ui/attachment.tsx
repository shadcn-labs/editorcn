"use client";

import * as React from "react";

import { Button } from "./button";
import type { ButtonProps, ButtonSize } from "./button";
import { cn } from "./utils";

type AttachmentSize = "default" | "sm" | "xs";
type AttachmentOrientation = "horizontal" | "vertical";
type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";

const attachmentBaseClass =
  "group/attachment relative flex w-fit max-w-full min-w-0 shrink-0 flex-wrap rounded-xl border bg-card text-card-foreground transition-colors focus-within:ring-1 focus-within:ring-ring/50 has-[>a,>button]:hover:bg-muted/50 data-[state=error]:border-destructive/30 data-[state=idle]:border-dashed";

const orientationClasses: Record<AttachmentOrientation, string> = {
  horizontal: "min-w-40 items-center",
  vertical: "w-24 flex-col has-data-[slot=attachment-content]:w-30",
};

const sizeClasses: Record<AttachmentSize, string> = {
  default:
    "gap-2 text-sm has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2",
  sm: "gap-2.5 text-xs has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5",
  xs: "gap-1.5 rounded-lg text-xs has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1",
};

const mediaBaseClass =
  "relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-foreground group-data-[orientation=vertical]/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-md group-data-[state=error]/attachment:bg-destructive/10 group-data-[state=error]/attachment:text-destructive group-data-[orientation=vertical]/attachment:*:data-[slot=spinner]:size-6! [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5";

const mediaImageClass =
  "opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover";

interface AttachmentProps extends React.ComponentProps<"div"> {
  orientation?: AttachmentOrientation;
  size?: AttachmentSize;
  state?: AttachmentState;
}

const Attachment = ({
  className,
  orientation = "horizontal",
  size = "default",
  state = "done",
  ...props
}: AttachmentProps) => (
  <div
    data-slot="attachment"
    data-state={state}
    data-size={size}
    data-orientation={orientation}
    className={cn(
      attachmentBaseClass,
      orientationClasses[orientation],
      sizeClasses[size],
      className
    )}
    {...props}
  />
);

interface AttachmentMediaProps extends React.ComponentProps<"div"> {
  variant?: "icon" | "image";
}

const AttachmentMedia = ({
  className,
  variant = "icon",
  ...props
}: AttachmentMediaProps) => (
  <div
    data-slot="attachment-media"
    data-variant={variant}
    className={cn(
      mediaBaseClass,
      variant === "image" && mediaImageClass,
      className
    )}
    {...props}
  />
);

const AttachmentContent = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="attachment-content"
    className={cn(
      "max-w-full min-w-0 flex-1 leading-tight group-data-[orientation=vertical]/attachment:px-1",
      className
    )}
    {...props}
  />
);

const AttachmentTitle = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    data-slot="attachment-title"
    className={cn(
      "block max-w-full min-w-0 truncate font-medium group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer",
      className
    )}
    {...props}
  />
);

const AttachmentDescription = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    data-slot="attachment-description"
    className={cn(
      "mt-0.5 block min-w-0 max-w-full truncate text-xs text-muted-foreground group-data-[state=error]/attachment:text-destructive/80",
      className
    )}
    {...props}
  />
);

const AttachmentActions = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="attachment-actions"
    className={cn(
      "relative z-20 flex shrink-0 items-center group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-3 group-data-[orientation=vertical]/attachment:right-3 group-data-[orientation=vertical]/attachment:gap-1",
      className
    )}
    {...props}
  />
);

const actionSizes: Record<
  "default" | "icon" | "icon-sm" | "icon-xs",
  ButtonSize
> = {
  default: "default",
  icon: "icon",
  "icon-sm": "icon-sm",
  "icon-xs": "icon-sm",
};

interface AttachmentActionProps extends Omit<ButtonProps, "size"> {
  size?: keyof typeof actionSizes;
  variant?: "destructive" | "ghost";
}

const AttachmentAction = ({
  className,
  size = "icon-xs",
  variant = "ghost",
  ...props
}: AttachmentActionProps) => (
  <Button
    data-slot="attachment-action"
    danger={variant === "destructive"}
    size={actionSizes[size]}
    className={cn(className)}
    {...props}
  />
);

const AttachmentTrigger = ({
  className,
  type = "button",
  ...props
}: React.ComponentProps<"button">) => (
  <button
    type={type}
    data-slot="attachment-trigger"
    className={cn("absolute inset-0 z-10 outline-none", className)}
    {...props}
  />
);

const AttachmentGroup = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="attachment-group"
    className={cn(
      "flex min-w-0 scroll-fade-x snap-x snap-mandatory scroll-px-1 scrollbar-none gap-3 overflow-x-auto overscroll-x-contain py-1 *:data-[slot=attachment]:flex-none *:data-[slot=attachment]:snap-start",
      className
    )}
    {...props}
  />
);

export {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
};
