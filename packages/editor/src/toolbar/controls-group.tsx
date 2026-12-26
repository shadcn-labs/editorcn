import { useContext } from "react";

import { RichTextEditorContext } from "../core/context";
import type {
  RichTextEditorControlsGroupProps,
  RichTextEditorVariant,
} from "../core/types";
import { cn } from "../ui/utils";

const variantClasses: Record<RichTextEditorVariant, string> = {
  compact: "ec-rte-controls-group-variant-compact",
  default: "ec-rte-controls-group-variant-default",
  subtle: "ec-rte-controls-group-variant-subtle",
};

export const ControlsGroup = ({
  children,
  className,
}: RichTextEditorControlsGroupProps) => {
  const variant = useContext(RichTextEditorContext)?.variant;

  return (
    <div
      className={cn(
        "rte-controls-group flex items-center empty:hidden",
        variant && variantClasses[variant],
        className
      )}
    >
      {children}
    </div>
  );
};
