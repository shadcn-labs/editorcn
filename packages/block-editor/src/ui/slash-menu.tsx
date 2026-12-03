import * as React from "react";

import { cn } from "./utils";

export type SlashMenuProps = React.HTMLAttributes<HTMLDivElement>;

const SlashMenu = React.forwardRef<HTMLDivElement, SlashMenuProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "block-editor-slash-menu z-100 flex w-64 max-w-[calc(100vw-1rem)] origin-[var(--origin,0_0)] animate-block-editor-slide-in flex-col overflow-hidden rounded-xl border border-border/60 bg-popover text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
);
SlashMenu.displayName = "SlashMenu";

export { SlashMenu };
