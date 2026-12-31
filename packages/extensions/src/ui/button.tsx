import * as React from "react";

import { useTooltip } from "./tooltip";
import type { TooltipSide } from "./tooltip";
import { cn } from "./utils";

export type ButtonSize = "default" | "icon" | "icon-sm";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  danger?: boolean;
  size?: ButtonSize;
  tooltip?: string;
  tooltipSide?: TooltipSide;
}

const sizeClasses: Record<ButtonSize, string> = {
  default: "ec-ext-btn-default",
  icon: "ext-btn--icon ec-ext-btn-icon",
  "icon-sm": "ext-btn--icon-sm ec-ext-btn-icon-sm",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      active = false,
      danger = false,
      size = "default",
      tooltip,
      tooltipSide,
      type = "button",
      onBlur,
      onFocus,
      onPointerDown,
      onPointerEnter,
      onPointerLeave,
      ...props
    },
    ref
  ) => {
    const tooltipHandlers = useTooltip(tooltip, tooltipSide);

    const cls = cn(
      "ext-btn inline-flex ec-ext-btn shrink-0 cursor-pointer items-center justify-center whitespace-nowrap outline-none disabled:pointer-events-none [&>svg]:shrink-0",
      sizeClasses[size],
      active && "ext-btn--active ec-ext-btn-active",
      danger && "ext-btn--danger ec-ext-btn-danger",
      className
    );

    return (
      <button
        ref={ref}
        type={type}
        className={cls}
        data-state={active ? "on" : "off"}
        aria-label={props["aria-label"] ?? tooltip}
        aria-pressed={active}
        onBlur={(event) => {
          tooltipHandlers?.onBlur(event);
          onBlur?.(event);
        }}
        onFocus={(event) => {
          tooltipHandlers?.onFocus(event);
          onFocus?.(event);
        }}
        onPointerDown={(event) => {
          tooltipHandlers?.onPointerDown(event);
          onPointerDown?.(event);
        }}
        onPointerEnter={(event) => {
          tooltipHandlers?.onPointerEnter(event);
          onPointerEnter?.(event);
        }}
        onPointerLeave={(event) => {
          tooltipHandlers?.onPointerLeave(event);
          onPointerLeave?.(event);
        }}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
