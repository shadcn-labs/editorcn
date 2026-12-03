import * as React from "react";

import { cn } from "./utils";

export type SlashMenuSearchProps = React.HTMLAttributes<HTMLDivElement>;

const SlashMenuSearch = React.forwardRef<HTMLDivElement, SlashMenuSearchProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "block-editor-slash-menu-search flex h-10 shrink-0 items-center gap-2 border-b border-border/60 bg-popover px-3 text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
);
SlashMenuSearch.displayName = "SlashMenuSearch";

export { SlashMenuSearch };
