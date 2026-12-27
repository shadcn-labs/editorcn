"use client";

import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive } from "radix-ui";
import { forwardRef } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../ui/utils";
import { withRender } from "./render";
import type { RenderProps } from "./render";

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

type ToggleProps = Omit<
  ComponentProps<typeof TogglePrimitive.Root>,
  "asChild"
> &
  RenderProps &
  VariantProps<typeof toggleVariants>;

const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      render,
      children,
      ...props
    },
    ref
  ) => (
    <TogglePrimitive.Root
      ref={ref}
      data-slot="toggle"
      className={cn(toggleVariants({ className, size, variant }))}
      {...props}
      {...withRender({ children, render })}
    />
  )
);
Toggle.displayName = "Toggle";

export { Toggle, toggleVariants };
