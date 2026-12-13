"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { forwardRef } from "react";

import { cn } from "../../ui/utils";

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center ec-rte-toggle whitespace-nowrap outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "ec-rte-toggle-size-default",
        lg: "ec-rte-toggle-size-lg",
        sm: "ec-rte-toggle-size-sm",
      },
      variant: {
        default: "ec-rte-toggle-variant-default",
        outline: "ec-rte-toggle-variant-outline",
      },
    },
  }
);

const Toggle = forwardRef<
  HTMLButtonElement,
  TogglePrimitive.Props & VariantProps<typeof toggleVariants>
>(({ className, variant = "default", size = "default", ...props }, ref) => (
  <TogglePrimitive
    ref={ref}
    data-slot="toggle"
    className={cn(toggleVariants({ className, size, variant }))}
    {...props}
  />
));
Toggle.displayName = "Toggle";

export { Toggle, toggleVariants };
