"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  PaletteIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { COLORS, PRESETS } from "@/constants/presets";
import type { ColorName } from "@/constants/presets";
import { ROUTES } from "@/constants/routes";
import { usePresetChoice, usePresetColor } from "@/hooks/use-preset-choice";
import { useRootAttribute } from "@/hooks/use-root-attribute";
import { cn } from "@/lib/utils";

export const Swatch = ({ color }: { color?: ColorName }) => {
  const theme = COLORS.find((item) => item.name === color)?.theme;
  return (
    <span
      aria-hidden
      className={cn(
        "size-3 shrink-0 rounded-full",
        theme ? "bg-(--swatch-light) dark:bg-(--swatch-dark)" : "bg-primary"
      )}
      style={
        theme
          ? ({
              "--swatch-dark": theme.dark["--primary"],
              "--swatch-light": theme.light["--primary"],
            } as CSSProperties)
          : undefined
      }
    />
  );
};

export const HomePresetMenu = () => {
  const [preset, setPreset] = usePresetChoice();
  const [color, setColor] = usePresetColor();
  const active = COLORS.find((item) => item.name === color);

  useRootAttribute(
    "data-preset-chrome",
    preset === "default" ? undefined : preset
  );
  useRootAttribute("data-preset-color", color ?? undefined);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:bottom-6">
      <div
        aria-label="Preview a preset"
        className="pointer-events-auto flex animate-in items-center gap-1 rounded-xl border border-border/60 bg-background/80 p-1 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] backdrop-blur-xl duration-200 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none"
        role="group"
      >
        <span className="hidden items-center gap-1.5 px-2 text-xs font-medium text-muted-foreground sm:flex">
          <PaletteIcon aria-hidden className="size-3.5" />
          Preset
        </span>
        <div className="flex items-center gap-0.5 rounded-lg border border-border/60 bg-background p-0.5">
          {PRESETS.map((item) => (
            <button
              aria-pressed={preset === item.name}
              className={cn(
                "inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none",
                preset === item.name && "bg-muted text-foreground"
              )}
              key={item.name}
              onClick={() => setPreset(item.name)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
        <DropdownMenu sounds>
          <DropdownMenuTrigger asChild>
            <button
              aria-label="Accent color"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:bg-muted data-[state=open]:text-foreground motion-reduce:transition-none"
              type="button"
            >
              <Swatch color={active?.name} />
              <span className="hidden sm:inline">
                {active?.label ?? "Color"}
              </span>
              <ChevronDownIcon aria-hidden className="size-3" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="min-w-40"
            collisionPadding={8}
            onCloseAutoFocus={(event) => event.preventDefault()}
            side="top"
            sideOffset={8}
          >
            <DropdownMenuItem onSelect={() => setColor(null)} sound="click">
              <Swatch />
              Preset color
              {color === null ? (
                <CheckIcon aria-hidden className="ml-auto" />
              ) : null}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {COLORS.map((item) => (
              <DropdownMenuItem
                key={item.name}
                onSelect={() => setColor(item.name)}
                sound="click"
              >
                <Swatch color={item.name} />
                {item.label}
                {color === item.name ? (
                  <CheckIcon aria-hidden className="ml-auto" />
                ) : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Link
          aria-label="Customize in the playground"
          className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 ease-out outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
          href={ROUTES.PLAYGROUND}
          title="Customize"
        >
          <SlidersHorizontalIcon aria-hidden className="size-3.5" />
        </Link>
      </div>
    </div>
  );
};
