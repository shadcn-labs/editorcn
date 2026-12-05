export const PRESETS = [
  { label: "Default", name: "default" },
  { label: "Soft", name: "soft" },
  { label: "Compact", name: "compact" },
] as const;

export type PresetName = (typeof PRESETS)[number]["name"];
