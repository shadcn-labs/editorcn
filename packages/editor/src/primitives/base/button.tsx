import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "../../ui/utils";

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

const Button = ({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) => (
  <ButtonPrimitive
    data-slot="button"
    className={cn(buttonVariants({ className, size, variant }))}
    {...props}
  />
);

export { Button, buttonVariants };
