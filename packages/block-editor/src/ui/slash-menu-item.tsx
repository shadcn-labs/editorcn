import * as React from "react";

import { cn } from "./utils";

export interface SlashMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

const SlashMenuItem = React.forwardRef<HTMLButtonElement, SlashMenuItemProps>(
  ({ className, selected = false, ...props }, ref) => {
    const cls = cn(
      "block-editor-slash-menu-item flex h-8 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-md border-none bg-transparent px-2 text-left text-sm text-popover-foreground outline-none [transition:background-color_150ms_ease-out,color_150ms_ease-out] focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none",
      selected &&
        "block-editor-slash-menu-item--selected bg-accent text-accent-foreground [&_.block-editor-slash-menu-item-icon]:text-foreground",
      className
    );

    return <button ref={ref} type="button" className={cls} {...props} />;
  }
);
SlashMenuItem.displayName = "SlashMenuItem";

export { SlashMenuItem };
