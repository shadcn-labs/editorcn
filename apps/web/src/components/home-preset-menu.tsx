"use client";

import { PaletteIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { PRESETS } from "@/constants/presets";
import type { PresetName } from "@/constants/presets";
import { cn } from "@/lib/utils";

export const HomePresetMenu = () => {
  const [preset, setPreset] = useState<PresetName>("default");

  useEffect(() => {
    const root = document.documentElement;
    if (preset === "default") {
      delete root.dataset.presetChrome;
    } else {
      root.dataset.presetChrome = preset;
    }
    return () => {
      delete root.dataset.presetChrome;
    };
  }, [preset]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:bottom-6">
      <div
        aria-label="Preview a preset"
        className="pointer-events-auto flex animate-in items-center gap-1 rounded-xl border border-border/60 bg-background/80 p-1 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] backdrop-blur-xl duration-200 fade-in-0 slide-in-from-bottom-2 motion-reduce:animate-none"
        role="group"
      >
        <span className="flex items-center gap-1.5 px-2 text-xs font-medium text-muted-foreground">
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
      </div>
    </div>
  );
};
