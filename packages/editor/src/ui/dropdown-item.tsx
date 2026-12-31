import * as React from "react";

import { cn } from "./utils";

export interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

const DropdownItem = React.forwardRef<HTMLButtonElement, DropdownItemProps>(
  ({ className, active = false, ...props }, ref) => {
    const cls = cn(
      "rte-bubble-dropdown-item relative z-1 flex ec-rte-bubble-dropdown-item cursor-pointer items-center justify-start outline-none",
      active &&
        "rte-bubble-dropdown-item--active ec-rte-bubble-dropdown-item-active",
      className
    );

    return (
      <button
        ref={ref}
        type="button"
        data-dropdown-item
        className={cls}
        {...props}
      />
    );
  }
);
DropdownItem.displayName = "DropdownItem";

export { DropdownItem };
