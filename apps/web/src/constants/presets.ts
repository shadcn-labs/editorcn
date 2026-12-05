export const PRESETS = [
  { label: "Default", name: "default" },
  { label: "Soft", name: "soft" },
] as const;

export type PresetName = (typeof PRESETS)[number]["name"];
