import { forwardRef } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../ui/utils";

const Input = forwardRef<HTMLInputElement, ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        "ec-rte-input outline-none file:inline-flex disabled:pointer-events-none disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
