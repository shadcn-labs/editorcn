import * as React from "react";

import { cn } from "./utils";

export type SlashMenuSearchInputProps =
  React.InputHTMLAttributes<HTMLInputElement>;

const SlashMenuSearchInput = React.forwardRef<
  HTMLInputElement,
  SlashMenuSearchInputProps
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    type="text"
    className={cn(
      "block-editor-slash-menu-search-input h-full w-full min-w-0 border-none bg-transparent text-sm [font-family:inherit] text-popover-foreground outline-none placeholder:text-muted-foreground",
      className
    )}
    {...props}
  />
));
SlashMenuSearchInput.displayName = "SlashMenuSearchInput";

export { SlashMenuSearchInput };
