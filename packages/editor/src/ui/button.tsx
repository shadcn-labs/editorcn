import * as React from "react";

import { cn } from "./utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, active = false, ...props }, ref) => {
    const cls = cn(
      "rte-bubble-btn flex ec-rte-bubble-btn cursor-pointer items-center justify-center whitespace-nowrap",
      active && "rte-bubble-btn--active ec-rte-bubble-btn-active",
      className
    );

    return <button ref={ref} type="button" className={cls} {...props} />;
  }
);
Button.displayName = "Button";

export { Button };
