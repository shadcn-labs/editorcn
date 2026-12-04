import * as React from "react";

import { cn } from "./utils";

export type SeparatorProps = React.HTMLAttributes<HTMLDivElement>;

const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rte-bubble-separator ec-rte-bubble-separator shrink-0",
        className
      )}
      {...props}
    />
  )
);
Separator.displayName = "Separator";

export { Separator };
