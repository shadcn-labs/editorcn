import * as React from "react";

import { cn } from "./utils";

export interface SlashMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

const SlashMenuItem = React.forwardRef<HTMLButtonElement, SlashMenuItemProps>(
  ({ className, selected = false, ...props }, ref) => {
    const cls = cn(
      "block-editor-slash-menu-item flex ec-block-editor-slash-menu-item shrink-0 cursor-pointer items-center outline-none",
      selected &&
        "block-editor-slash-menu-item--selected ec-block-editor-slash-menu-item-selected",
      className
    );

    return <button ref={ref} type="button" className={cls} {...props} />;
  }
);
SlashMenuItem.displayName = "SlashMenuItem";

export { SlashMenuItem };
