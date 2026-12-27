import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { forwardRef } from "react";
import type { ComponentProps } from "react";

import { cn } from "../../ui/utils";
import { withRender } from "./render";
import type { RenderProps } from "./render";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center ec-rte-button bg-clip-padding whitespace-nowrap outline-none select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "ec-rte-button-size-default",
        icon: "ec-rte-button-size-icon",
        "icon-lg": "ec-rte-button-size-icon-lg",
        "icon-sm": "ec-rte-button-size-icon-sm",
        "icon-xs": "ec-rte-button-size-icon-xs",
        lg: "ec-rte-button-size-lg",
        sm: "ec-rte-button-size-sm",
        xs: "ec-rte-button-size-xs",
      },
      variant: {
        default: "ec-rte-button-variant-default",
        destructive: "ec-rte-button-variant-destructive",
        ghost: "ec-rte-button-variant-ghost",
        link: "ec-rte-button-variant-link",
        outline: "ec-rte-button-variant-outline",
        secondary: "ec-rte-button-variant-secondary",
      },
    },
  }
);

type ButtonProps = ComponentProps<"button"> &
  RenderProps &
  VariantProps<typeof buttonVariants>;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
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
  ) => {
    const slot = withRender({ children, render });
    const classes = cn(buttonVariants({ className, size, variant }));
    if (slot.asChild) {
      const slotProps = {
        ...props,
        type: props.type ?? (render?.type === "button" ? "button" : undefined),
      };
      return (
        <Slot.Root
          ref={ref}
          data-slot="button"
          className={classes}
          {...slotProps}
        >
          {slot.children}
        </Slot.Root>
      );
    }
    return (
      <button
        ref={ref}
        data-slot="button"
        className={classes}
        {...props}
        type={props.type ?? "button"}
      >
        {slot.children}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
