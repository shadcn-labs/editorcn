import * as React from "react";

import { cn } from "./utils";

export type SlashMenuListProps = React.HTMLAttributes<HTMLDivElement>;

const SlashMenuList = React.forwardRef<HTMLDivElement, SlashMenuListProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "block-editor-slash-menu-list flex ec-block-editor-slash-menu-list scroll-py-1 flex-col overflow-y-auto overscroll-contain",
        className
      )}
      {...props}
    />
  )
);
SlashMenuList.displayName = "SlashMenuList";

export { SlashMenuList };
