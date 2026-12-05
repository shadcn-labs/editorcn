export const PRESETS = [
  { label: "Default", name: "default" },
  { label: "Soft", name: "soft" },
  { label: "Compact", name: "compact" },
  { label: "Sharp", name: "sharp" },
] as const;

export type PresetName = (typeof PRESETS)[number]["name"];
