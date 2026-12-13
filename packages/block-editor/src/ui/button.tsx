import * as React from "react";

import { cn } from "./utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, active = false, ...props }, ref) => {
    const cls = cn(
      "block-editor-bubble-btn flex ec-block-editor-bubble-btn cursor-pointer items-center whitespace-nowrap",
      active &&
        "block-editor-bubble-btn--active ec-block-editor-bubble-btn-active",
      className
    );

    return <button ref={ref} type="button" className={cls} {...props} />;
  }
);
Button.displayName = "Button";

export { Button };
