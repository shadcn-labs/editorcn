"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../ui/utils";

const TooltipProvider = ({
  delay = 0,
  ...props
}: TooltipPrimitive.Provider.Props) => (
  <TooltipPrimitive.Provider
    data-slot="tooltip-provider"
    delay={delay}
    {...props}
  />
);

const Tooltip = ({ ...props }: TooltipPrimitive.Root.Props) => (
  <TooltipPrimitive.Root data-slot="tooltip" {...props} />
);

const TooltipTrigger = ({ ...props }: TooltipPrimitive.Trigger.Props) => (
  <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
);

const TooltipContent = ({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Positioner
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className="isolate z-50"
    >
      <TooltipPrimitive.Popup
        data-slot="tooltip-content"
        className={cn(
          "z-50 inline-flex ec-rte-tooltip-content origin-(--transform-origin) items-center **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="z-50 ec-rte-tooltip-arrow data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=top]:-bottom-2.5" />
      </TooltipPrimitive.Popup>
    </TooltipPrimitive.Positioner>
  </TooltipPrimitive.Portal>
);

type TooltipHandle = TooltipPrimitive.Handle<string>;

const createTooltipHandle = (): TooltipHandle =>
  TooltipPrimitive.createHandle<string>();

const TooltipHost = ({
  handle,
  children,
  ...props
}: { handle: TooltipHandle; children?: ReactNode } & Omit<
  ComponentProps<typeof TooltipContent>,
  "children"
>) => (
  <>
    {children}
    <Tooltip handle={handle}>
      {({ payload }) => (
        <TooltipContent {...props}>{payload as string}</TooltipContent>
      )}
    </Tooltip>
  </>
);

export {
  createTooltipHandle,
  Tooltip,
  TooltipContent,
  TooltipHost,
  TooltipProvider,
  TooltipTrigger,
};
export type { TooltipHandle };
