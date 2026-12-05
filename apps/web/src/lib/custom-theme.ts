import { COLORS, PRESETS } from "@/constants/presets";
import type {
  ColorName,
  PresetName,
  ThemeModes,
  ThemeVars,
} from "@/constants/presets";

export const TOKEN_GROUPS = [
  {
    label: "Surfaces",
    tokens: [
      { key: "--background", label: "Background" },
      { key: "--card", label: "Card" },
      { key: "--popover", label: "Popover" },
      { key: "--muted", label: "Muted" },
      { key: "--surface", label: "Surface" },
    ],
  },
  {
    label: "Text",
    tokens: [
      { key: "--foreground", label: "Foreground" },
      { key: "--card-foreground", label: "Card text" },
      { key: "--popover-foreground", label: "Popover text" },
      { key: "--muted-foreground", label: "Muted text" },
    ],
  },
  {
    label: "Brand",
    tokens: [
      { key: "--primary", label: "Primary" },
      { key: "--primary-foreground", label: "Primary text" },
      { key: "--secondary", label: "Secondary" },
      { key: "--secondary-foreground", label: "Secondary text" },
      { key: "--accent", label: "Accent" },
      { key: "--accent-foreground", label: "Accent text" },
    ],
  },
  {
    label: "Lines",
    tokens: [
      { key: "--border", label: "Border" },
      { key: "--input", label: "Input" },
      { key: "--ring", label: "Focus ring" },
    ],
  },
  {
    label: "Editor",
    tokens: [
      { key: "--selection", label: "Selection" },
      { key: "--selection-foreground", label: "Selection text" },
      { key: "--code-highlight", label: "Code highlight" },
    ],
  },
] as const;

export type ThemeToken = (typeof TOKEN_GROUPS)[number]["tokens"][number]["key"];

const TOKENS: ThemeToken[] = TOKEN_GROUPS.flatMap((group) =>
  group.tokens.map((token) => token.key)
);

const TINTED: ThemeToken[] = [
  "--background",
  "--card",
  "--popover",
  "--muted",
  "--surface",
  "--foreground",
  "--card-foreground",
  "--popover-foreground",
  "--muted-foreground",
  "--border",
  "--input",
  "--code-highlight",
];

export const RADIUS_RANGE = { max: 1.5, min: 0, step: 0.025 } as const;
export const SPACING_RANGE = { max: 1.25, min: 0.75, step: 0.05 } as const;
export const MAX_TINT_CHROMA = 0.04;

export type Mode = "light" | "dark";

export type TokenOverrides = Partial<Record<ThemeToken, string>>;

export interface Tint {
  amount: number;
  hue: number;
}

export interface ThemeConfig {
  accent: string | null;
  color: ColorName | null;
  dark: TokenOverrides;
  light: TokenOverrides;
  preset: PresetName;
  radius: number | null;
  spacing: number | null;
  tint: Tint | null;
}

export const EMPTY_CONFIG: ThemeConfig = {
  accent: null,
  color: null,
  dark: {},
  light: {},
  preset: "default",
  radius: null,
  spacing: null,
  tint: null,
};

const HEX = /^#[\da-f]{6}(?:[\da-f]{2})?$/i;
const SOLID_HEX = /^#[\da-f]{6}$/i;
const TOKEN_KEYS = new Set<string>(TOKENS);

export const isHex = (value: string) => HEX.test(value);

const isPreset = (value: unknown): value is PresetName =>
  PRESETS.some((preset) => preset.name === value);

const isColor = (value: unknown): value is ColorName =>
  COLORS.some((color) => color.name === value);

const inRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= min &&
  value <= max;

const round = (value: number, digits = 3) =>
  Math.round(value * 10 ** digits) / 10 ** digits;

const readTokens = (value: unknown) => {
  const tokens: TokenOverrides = {};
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

const writeTokens = (tokens: TokenOverrides) =>
  Object.keys(tokens).length > 0
    ? Object.fromEntries(
        Object.entries(tokens).map(([key, hex]) => [key.slice(2), hex] as const)
      )
    : undefined;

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
      a: config.accent ?? undefined,
      c: config.color ?? undefined,
      d: writeTokens(config.dark),
      l: writeTokens(config.light),
      p: config.preset,
      r: config.radius ?? undefined,
      s: config.spacing ?? undefined,
      t: config.tint ? [config.tint.hue, config.tint.amount] : undefined,
    })
  );

export const decodeConfig = (text: string): ThemeConfig | null => {
  if (!/^[\w-]{1,6000}$/.test(text)) {
    return null;
  }
  try {
    const raw = JSON.parse(fromBase64Url(text)) as Record<string, unknown>;
    if (!isPreset(raw.p)) {
      return null;
    }
    const tint = Array.isArray(raw.t) ? raw.t : [];
    return {
      accent:
        typeof raw.a === "string" && SOLID_HEX.test(raw.a)
          ? raw.a.toLowerCase()
          : null,
      color: isColor(raw.c) ? raw.c : null,
      dark: readTokens(raw.d),
      light: readTokens(raw.l),
      preset: raw.p,
      radius: inRange(raw.r, RADIUS_RANGE.min, RADIUS_RANGE.max)
        ? round(raw.r)
        : null,
      spacing: inRange(raw.s, SPACING_RANGE.min, SPACING_RANGE.max)
        ? round(raw.s, 2)
        : null,
      tint:
        inRange(tint[0], 0, 360) && inRange(tint[1], 0, 1)
          ? { amount: round(tint[1], 2), hue: Math.round(tint[0]) }
          : null,
    };
  } catch {
    return null;
  }
};

export const isCustomized = (config: ThemeConfig) =>
  config.accent !== null ||
  config.radius !== null ||
  config.spacing !== null ||
  config.tint !== null ||
  Object.keys(config.light).length > 0 ||
  Object.keys(config.dark).length > 0;

export const presetOf = (name: PresetName) =>
  PRESETS.find((preset) => preset.name === name) ?? PRESETS[0];

const colorOf = (name: ColorName | null) =>
  COLORS.find((color) => color.name === name);

const OKLCH =
  /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?))?\s*\)$/i;

const parseOklch = (value: string) => {
  const match = OKLCH.exec(value.trim());
  if (!match) {
    return null;
  }
  return {
    alpha: match[5],
    c: Number(match[3]),
    h: Number(match[4]),
    l: Number(match[1]) / (match[2] ? 100 : 1),
  };
};

const tinted = (value: string, tint: Tint) => {
  const color = parseOklch(value);
  if (!color) {
    return value;
  }
  const chroma = round(tint.amount * MAX_TINT_CHROMA * (1 - color.l * 0.5), 4);
  return `oklch(${round(color.l)} ${chroma} ${tint.hue}${color.alpha ? ` / ${color.alpha}` : ""})`;
};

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
  const color = parseOklch(value);
  if (!color) {
    return null;
  }
  const hue = (color.h * Math.PI) / 180;
  const a = color.c * Math.cos(hue);
  const b = color.c * Math.sin(hue);
  const l = (color.l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (color.l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (color.l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const hex = `#${channel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)}${channel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)}${channel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)}`;
  if (color.alpha === undefined) {
    return hex;
  }
  const alpha = color.alpha.endsWith("%")
    ? Number(color.alpha.slice(0, -1)) / 100
    : Number(color.alpha);
  return alpha >= 1
    ? hex
    : `${hex}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0")}`;
};

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const readableOn = (hex: string) =>
  luminance(hex) > 0.36 ? "#0a0a0a" : "#ffffff";

const accentVars = (hex: string): TokenOverrides => ({
  "--primary": hex,
  "--primary-foreground": readableOn(hex),
  "--ring": hex,
  "--selection": hex,
  "--selection-foreground": readableOn(hex),
});

const baseVars = (config: ThemeConfig, mode: Mode): ThemeVars => {
  const base = presetOf(config.preset).base[mode] as ThemeVars;
  const vars: ThemeVars = {};
  for (const token of TOKENS) {
    const value = base[token];
    if (value !== undefined) {
      vars[token] = value;
    }
  }
  return vars;
};

export const fullVars = (config: ThemeConfig, mode: Mode): ThemeVars => {
  const vars = baseVars(config, mode);
  if (config.tint && config.tint.amount > 0) {
    for (const token of TINTED) {
      const value = vars[token];
      if (value !== undefined) {
        vars[token] = tinted(value, config.tint);
      }
    }
  }
  return {
    ...vars,
    ...(colorOf(config.color)?.theme[mode] as ThemeVars | undefined),
    ...(config.accent ? accentVars(config.accent) : {}),
    ...config[mode],
  };
};

const themeVars = (config: ThemeConfig, mode: Mode): ThemeVars => {
  const own = presetOf(config.preset).theme[mode] as ThemeVars;
  const full = fullVars(config, mode);
  const base = baseVars(config, mode);
  const vars: ThemeVars = { ...own };
  for (const [token, value] of Object.entries(full)) {
    if (value !== base[token] || token in own) {
      vars[token] = value;
    }
  }
  if (config.radius !== null) {
    vars["--radius"] = `${config.radius}rem`;
  }
  if (config.spacing !== null && mode === "light") {
    vars["--spacing"] = `${round(0.25 * config.spacing, 4)}rem`;
  }
  return vars;
};

export const themeOf = (config: ThemeConfig): ThemeModes => ({
  dark: themeVars(config, "dark"),
  light: themeVars(config, "light"),
});

export const presetRadius = (config: ThemeConfig) => {
  const value = (presetOf(config.preset).base.light as ThemeVars)["--radius"];
  const rem = value?.endsWith("rem") ? Number.parseFloat(value) : Number.NaN;
  return Number.isFinite(rem) ? rem : 0.625;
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
  const preset = presetOf(config.preset);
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
