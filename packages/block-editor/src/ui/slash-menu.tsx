import * as React from "react";

import { cn } from "./utils";

export type SlashMenuProps = React.HTMLAttributes<HTMLDivElement>;

const SlashMenu = React.forwardRef<HTMLDivElement, SlashMenuProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "block-editor-slash-menu z-100 flex ec-block-editor-slash-menu origin-[var(--origin,0_0)] flex-col overflow-hidden",
        className
      )}
      {...props}
    />
  )
);
SlashMenu.displayName = "SlashMenu";

export { SlashMenu };
