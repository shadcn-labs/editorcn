"use client";

import { Slider as SliderPrimitive } from "radix-ui";
import type * as React from "react";

import { cn } from "@/lib/utils";

const Slider = ({
  className,
  trackClassName,
  trackStyle,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  trackClassName?: string;
  trackStyle?: React.CSSProperties;
}) => (
  <SliderPrimitive.Root
    className={cn(
      "relative flex w-full touch-none items-center select-none data-disabled:opacity-50",
      className
    )}
    data-slot="slider"
    {...props}
  >
    <SliderPrimitive.Track
      className={cn(
        "relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted",
        trackClassName
      )}
      data-slot="slider-track"
      style={trackStyle}
    >
      {trackStyle ? null : (
        <SliderPrimitive.Range
          className="absolute h-full bg-primary"
          data-slot="slider-range"
        />
      )}
    </SliderPrimitive.Track>
    {(props.value ?? props.defaultValue ?? [0]).map((_, index) => (
      <SliderPrimitive.Thumb
        className="block size-4 shrink-0 rounded-full border border-border bg-background shadow-[0_1px_3px_rgb(0_0_0/0.2)] transition-[box-shadow] duration-150 ease-out outline-none hover:ring-4 hover:ring-ring/20 focus-visible:ring-4 focus-visible:ring-ring/40 motion-reduce:transition-none"
        data-slot="slider-thumb"
        key={index}
      />
    ))}
  </SliderPrimitive.Root>
);

export { Slider };
