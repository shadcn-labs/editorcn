export const PRESETS = [
  { label: "Default", name: "default" },
  { label: "Soft", name: "soft" },
  { label: "Compact", name: "compact" },
  { label: "Sharp", name: "sharp" },
] as const;

export type PresetName = (typeof PRESETS)[number]["name"];

export const COLORS = [
  { label: "Blue", name: "blue", swatch: "bg-blue-600 dark:bg-blue-500" },
  {
    label: "Violet",
    name: "violet",
    swatch: "bg-violet-600 dark:bg-violet-500",
  },
  {
    label: "Emerald",
    name: "emerald",
    swatch: "bg-emerald-600 dark:bg-emerald-500",
  },
  {
    label: "Orange",
    name: "orange",
    swatch: "bg-orange-600 dark:bg-orange-500",
  },
  { label: "Rose", name: "rose", swatch: "bg-rose-600 dark:bg-rose-500" },
  { label: "Amber", name: "amber", swatch: "bg-amber-600 dark:bg-amber-500" },
] as const;

export type ColorName = (typeof COLORS)[number]["name"];
