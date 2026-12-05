import { COLORS, PRESETS } from "@/constants/presets";
import type {
  ColorName,
  PresetName,
  ThemeModes,
  ThemeVars,
} from "@/constants/presets";

export const THEME_TOKENS = [
  { key: "--background", label: "Background" },
  { key: "--foreground", label: "Foreground" },
  { key: "--card", label: "Card" },
  { key: "--muted", label: "Muted" },
  { key: "--muted-foreground", label: "Muted text" },
  { key: "--border", label: "Border" },
  { key: "--primary", label: "Primary" },
  { key: "--primary-foreground", label: "Primary text" },
  { key: "--accent", label: "Accent" },
  { key: "--accent-foreground", label: "Accent text" },
] as const;

export type ThemeToken = (typeof THEME_TOKENS)[number]["key"];

export const RADII = ["0", "0.25", "0.5", "0.75", "1", "1.25"] as const;

export type Mode = "light" | "dark";

export interface ThemeConfig {
  color: ColorName | null;
  dark: Partial<Record<ThemeToken, string>>;
  light: Partial<Record<ThemeToken, string>>;
  preset: PresetName;
  radius: string | null;
}

export const DEFAULT_CONFIG: ThemeConfig = {
  color: null,
  dark: {},
  light: {},
  preset: "default",
  radius: null,
};

const HEX = /^#[\da-f]{6}(?:[\da-f]{2})?$/i;
const RADIUS = /^(?:0|[0-2](?:\.\d{1,3})?)$/;
const TOKEN_KEYS = new Set<string>(THEME_TOKENS.map((token) => token.key));

const isPreset = (value: unknown): value is PresetName =>
  PRESETS.some((preset) => preset.name === value);

const isColor = (value: unknown): value is ColorName =>
  COLORS.some((color) => color.name === value);

const readTokens = (value: unknown) => {
  const tokens: Partial<Record<ThemeToken, string>> = {};
  if (!value || typeof value !== "object") {
    return tokens;
  }
  for (const [key, hex] of Object.entries(value)) {
    const token = `--${key}`;
    if (TOKEN_KEYS.has(token) && typeof hex === "string" && HEX.test(hex)) {
      tokens[token as ThemeToken] = hex.toLowerCase();
    }
  }
  return tokens;
};

const writeTokens = (tokens: Partial<Record<ThemeToken, string>>) =>
  Object.fromEntries(
    Object.entries(tokens).map(([key, hex]) => [key.slice(2), hex] as const)
  );

const toBase64Url = (text: string) =>
  btoa(String.fromCodePoint(...new TextEncoder().encode(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

const fromBase64Url = (text: string) =>
  new TextDecoder().decode(
    Uint8Array.from(
      atob(text.replaceAll("-", "+").replaceAll("_", "/")),
      (char) => char.codePointAt(0) ?? 0
    )
  );

export const encodeConfig = (config: ThemeConfig) =>
  toBase64Url(
    JSON.stringify({
      c: config.color ?? undefined,
      d:
        Object.keys(config.dark).length > 0
          ? writeTokens(config.dark)
          : undefined,
      l:
        Object.keys(config.light).length > 0
          ? writeTokens(config.light)
          : undefined,
      p: config.preset,
      r: config.radius ?? undefined,
    })
  );

export const decodeConfig = (text: string): ThemeConfig | null => {
  if (!/^[\w-]{1,4000}$/.test(text)) {
    return null;
  }
  try {
    const raw = JSON.parse(fromBase64Url(text)) as Record<string, unknown>;
    if (!isPreset(raw.p)) {
      return null;
    }
    return {
      color: isColor(raw.c) ? raw.c : null,
      dark: readTokens(raw.d),
      light: readTokens(raw.l),
      preset: raw.p,
      radius: typeof raw.r === "string" && RADIUS.test(raw.r) ? raw.r : null,
    };
  } catch {
    return null;
  }
};

export const isCustomized = (config: ThemeConfig) =>
  config.radius !== null ||
  Object.keys(config.light).length > 0 ||
  Object.keys(config.dark).length > 0;

const presetOf = (config: ThemeConfig) =>
  PRESETS.find((preset) => preset.name === config.preset) ?? PRESETS[0];

const colorOf = (config: ThemeConfig) =>
  COLORS.find((color) => color.name === config.color);

const withRadius = (vars: ThemeVars, radius: string | null) =>
  radius === null ? vars : { ...vars, "--radius": `${radius}rem` };

export const themeOf = (config: ThemeConfig): ThemeModes => {
  const preset = presetOf(config).theme;
  const color = colorOf(config)?.theme;
  return {
    dark: withRadius(
      { ...preset.dark, ...color?.dark, ...config.dark },
      config.radius
    ),
    light: withRadius(
      { ...preset.light, ...color?.light, ...config.light },
      config.radius
    ),
  };
};

export const baseValue = (
  config: ThemeConfig,
  mode: Mode,
  token: ThemeToken
) => {
  const color = colorOf(config)?.theme[mode] as ThemeVars | undefined;
  const base = presetOf(config).base[mode] as ThemeVars;
  return color?.[token] ?? base[token] ?? "";
};

const ruleCss = (selector: string, vars: ThemeVars) =>
  `${selector} {\n${Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n")}\n}`;

export const themeCss = (theme: ThemeModes) =>
  [
    Object.keys(theme.light).length > 0 ? ruleCss(":root", theme.light) : "",
    Object.keys(theme.dark).length > 0 ? ruleCss(".dark", theme.dark) : "",
  ]
    .filter(Boolean)
    .join("\n\n");

const cssVars = (vars: ThemeVars) =>
  Object.fromEntries(
    Object.entries(vars)
      .map(([key, value]) => [key.slice(2), value] as const)
      .toSorted(([a], [b]) => a.localeCompare(b))
  );

export const themeItem = (config: ThemeConfig) => {
  const { dark, light } = themeOf(config);
  const { "--radius": radius, ...darkColors } = dark;
  const preset = presetOf(config);
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    cssVars: {
      dark: cssVars(radius === light["--radius"] ? darkColors : dark),
      light: cssVars(light),
    },
    description: `A custom theme built on the ${preset.label} preset in the editorcn playground.`,
    name: "theme",
    title: `Custom ${preset.label} theme`,
    type: "registry:theme",
  };
};

const OKLCH =
  /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/i;

const channel = (linear: number) => {
  const value =
    linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, value)) * 255)
    .toString(16)
    .padStart(2, "0");
};

export const toHex = (value: string) => {
  if (HEX.test(value)) {
    return value.toLowerCase();
  }
  const match = OKLCH.exec(value.trim());
  if (!match) {
    return null;
  }
  const lightness = Number(match[1]) / (match[2] ? 100 : 1);
  const chroma = Number(match[3]);
  const hue = (Number(match[4]) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const hex = `#${channel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)}${channel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)}${channel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)}`;
  if (match[5] === undefined) {
    return hex;
  }
  const alpha = Number(match[5]) / (match[6] ? 100 : 1);
  return alpha >= 1
    ? hex
    : `${hex}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0")}`;
};
