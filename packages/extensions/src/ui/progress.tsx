"use client";

import * as React from "react";

import { cn } from "./utils";

const ProgressTrack = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="progress-track"
    className={cn(
      "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
      className
    )}
    {...props}
  />
);

const ProgressIndicator = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="progress-indicator"
    className={cn("h-full bg-primary transition-all", className)}
    {...props}
  />
);

const Progress = ({
  children,
  className,
  value = 0,
  ...props
}: React.ComponentProps<"div"> & { value?: number | null }) => {
  const percent = Math.max(0, Math.min(100, value ?? 0));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      data-slot="progress"
      className={cn("flex flex-wrap gap-3", className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator style={{ width: `${percent}%` }} />
      </ProgressTrack>
    </div>
  );
};

const ProgressLabel = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    className={cn("text-sm font-medium", className)}
    data-slot="progress-label"
    {...props}
  />
);

const ProgressValue = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    className={cn(
      "ml-auto text-sm text-muted-foreground tabular-nums",
      className
    )}
    data-slot="progress-value"
    {...props}
  />
);

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
};
