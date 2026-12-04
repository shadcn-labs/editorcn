import * as React from "react";

import { cn } from "./utils";

export type DropdownIconProps = React.HTMLAttributes<HTMLSpanElement>;

const DropdownIcon = React.forwardRef<HTMLSpanElement, DropdownIconProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "rte-bubble-dropdown-icon flex ec-rte-bubble-dropdown-icon shrink-0 items-center justify-center",
        className
      )}
      {...props}
    />
  )
);
DropdownIcon.displayName = "DropdownIcon";

export { DropdownIcon };
