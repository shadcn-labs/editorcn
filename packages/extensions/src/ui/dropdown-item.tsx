import * as React from "react";

import { cn } from "./utils";

export interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  danger?: boolean;
}

const DropdownMenuItem = React.forwardRef<
  HTMLButtonElement,
  DropdownMenuItemProps
>(({ className, danger = false, type = "button", ...props }, ref) => (
  <button
    ref={ref}
    type={type}
    role="menuitem"
    data-dropdown-item
    className={cn(
      "ext-dropdown-item relative z-1 flex ec-ext-dropdown-item cursor-pointer items-center hover:outline-none focus-visible:outline-none disabled:pointer-events-none [&>svg]:shrink-0",
      danger && "ext-dropdown-item--danger ec-ext-dropdown-item-danger",
      className
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = "DropdownMenuItem";

export { DropdownMenuItem };
