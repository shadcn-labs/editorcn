import { SITE_PRESETS } from "@/constants/presets.generated";

export const PRESETS = SITE_PRESETS.presets;

export type PresetName = (typeof PRESETS)[number]["name"];

export const COLORS = SITE_PRESETS.colors;

export type ColorName = (typeof COLORS)[number]["name"];

export type ThemeVars = Record<string, string>;

export interface ThemeModes {
  dark: ThemeVars;
  light: ThemeVars;
}
