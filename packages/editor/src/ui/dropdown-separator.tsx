import * as React from "react";

import { cn } from "./utils";

export type DropdownSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

const DropdownSeparator = React.forwardRef<
  HTMLDivElement,
  DropdownSeparatorProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rte-bubble-dropdown-divider ec-rte-bubble-dropdown-divider",
      className
    )}
    {...props}
  />
));
DropdownSeparator.displayName = "DropdownSeparator";

export { DropdownSeparator };
