import { Input as InputPrimitive } from "@base-ui/react/input";
import * as React from "react";

import { cn } from "../../ui/utils";

const Input = ({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) => (
  <InputPrimitive
    type={type}
    data-slot="input"
    className={cn(
      "ec-rte-input outline-none file:inline-flex disabled:pointer-events-none disabled:cursor-not-allowed",
      className
    )}
    {...props}
  />
);

export { Input };
