import * as React from "react";

import { cn } from "./utils";

export interface DropdownItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  danger?: boolean;
}

const DropdownItem = React.forwardRef<HTMLButtonElement, DropdownItemProps>(
  ({ className, active = false, danger = false, ...props }, ref) => {
    const cls = cn(
      "block-editor-bubble-dropdown-item relative z-1 flex ec-block-editor-bubble-dropdown-item cursor-pointer items-center",
      active &&
        "block-editor-bubble-dropdown-item--active ec-block-editor-bubble-dropdown-item-active",
      danger &&
        "block-editor-bubble-dropdown-item--danger ec-block-editor-bubble-dropdown-item-danger",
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
