"use client";

import { RotateCcwIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState } from "react";

import { CodeBlockCommand } from "@/components/code-block-command";
import { CopyButton } from "@/components/copy-button";
import { Swatch } from "@/components/home-preset-menu";
import { TemplateDemo } from "@/components/template-demo";
import { COLORS, PRESETS } from "@/constants/presets";
import type { ColorName, PresetName } from "@/constants/presets";
import {
  REGISTRY_URL,
  usePresetChoice,
  usePresetColor,
} from "@/hooks/use-preset-choice";
import { useRootAttribute } from "@/hooks/use-root-attribute";
import {
  RADII,
  THEME_TOKENS,
  baseValue,
  decodeConfig,
  encodeConfig,
  isCustomized,
  themeCss,
  themeOf,
  toHex,
} from "@/lib/custom-theme";
import type { Mode, ThemeConfig, ThemeToken } from "@/lib/custom-theme";
import { cn } from "@/lib/utils";

type Overrides = Pick<ThemeConfig, "dark" | "light">;

const PREVIEWS = [
  { label: "Toolbar editor", name: "full-editor" },
  { label: "Block editor", name: "full-block-editor" },
] as const;

const chipClass =
  "inline-flex h-7 items-center gap-1.5 rounded-md border border-border/60 bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none";

const selectedChipClass =
  "border-primary bg-primary text-primary-foreground hover:text-primary-foreground";

const segmentClass =
  "h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none";

const ACCENT_TOKENS: ThemeToken[] = [
  "--primary",
  "--primary-foreground",
  "--accent",
  "--accent-foreground",
];

const omit = (
  vars: ThemeConfig["light"],
  tokens: ThemeToken[]
): ThemeConfig["light"] =>
  Object.fromEntries(
    Object.entries(vars).filter(([key]) => !tokens.includes(key as ThemeToken))
  );

const commandsFor = (target: string) => ({
  __bun__: `bunx --bun shadcn@latest add ${target}`,
  __npm__: `npx shadcn@latest add ${target}`,
  __pnpm__: `pnpm dlx shadcn@latest add ${target}`,
  __yarn__: `yarn shadcn@latest add ${target}`,
});

const Section = ({
  action,
  children,
  title,
}: {
  action?: React.ReactNode;
  children: React.ReactNode;
  title: string;
}) => (
  <section className="flex flex-col gap-2.5">
    <div className="flex h-7 items-center justify-between gap-2">
      <h2 className="text-xs font-medium text-muted-foreground">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const overridesCss = (overrides: Overrides, radius: string | null) => {
  const rule = (selector: string, vars: Record<string, string>) => {
    const entries = Object.entries(
      radius === null ? vars : { ...vars, "--radius": `${radius}rem` }
    );
    return entries.length > 0
      ? `${selector}{${entries.map(([key, value]) => `${key}:${value}`).join(";")}}`
      : "";
  };
  return [
    rule("html:not(.dark)[data-playground]", overrides.light),
    rule("html.dark[data-playground]", overrides.dark),
  ].join("");
};

const TokenRow = ({
  base,
  label,
  onChange,
  onReset,
  value,
}: {
  base: string;
  label: string;
  onChange: (hex: string) => void;
  onReset: () => void;
  value: string | undefined;
}) => {
  const baseHex = toHex(base);
  const current = value ?? baseHex ?? "#000000";
  const alpha = baseHex && baseHex.length === 9 ? baseHex.slice(7) : "";
  return (
    <div className="flex h-8 items-center gap-2.5 rounded-md px-1.5 hover:bg-muted/50">
      <label className="relative size-5 shrink-0 cursor-pointer overflow-hidden rounded-sm border border-border/60">
        <span
          aria-hidden
          className="absolute inset-0"
          style={{ background: current }}
        />
        <input
          aria-label={label}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(event) => onChange(`${event.target.value}${alpha}`)}
          type="color"
          value={current.slice(0, 7)}
        />
      </label>
      <span className="min-w-0 flex-1 truncate text-sm">{label}</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {current}
      </span>
      <button
        aria-label={`Reset ${label}`}
        className={cn(
          "inline-flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50",
          value === undefined && "invisible"
        )}
        onClick={onReset}
        type="button"
      >
        <RotateCcwIcon aria-hidden className="size-3.5" />
      </button>
    </div>
  );
};

export const Playground = () => {
  const [preset, setPreset] = usePresetChoice();
  const [color, setColor] = usePresetColor();
  const [radius, setRadius] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Overrides>({
    dark: {},
    light: {},
  });
  const [preview, setPreview] =
    useState<(typeof PREVIEWS)[number]["name"]>("full-editor");
  const [output, setOutput] = useState<"install" | "css">("install");
  const [loaded, setLoaded] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const mode: Mode = loaded && resolvedTheme === "dark" ? "dark" : "light";

  const config = useMemo<ThemeConfig>(
    () => ({ ...overrides, color, preset, radius }),
    [color, overrides, preset, radius]
  );
  const encoded = useMemo(() => encodeConfig(config), [config]);
  const customized = isCustomized(config);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("config");
    const decoded = param ? decodeConfig(param) : null;
    if (decoded) {
      setPreset(decoded.preset);
      setColor(decoded.color);
      setRadius(decoded.radius);
      setOverrides({ dark: decoded.dark, light: decoded.light });
    }
    setLoaded(true);
  }, [setColor, setPreset]);

  useEffect(() => {
    if (!loaded) {
      return;
    }
    const url = new URL(window.location.href);
    if (customized || preset !== "default" || color !== null) {
      url.searchParams.set("config", encoded);
    } else {
      url.searchParams.delete("config");
    }
    window.history.replaceState(window.history.state, "", url);
  }, [color, customized, encoded, loaded, preset]);

  useRootAttribute(
    "data-preset-chrome",
    preset === "default" ? undefined : preset
  );
  useRootAttribute("data-preset-color", color ?? undefined);
  useRootAttribute("data-playground", "");

  const setToken = (token: ThemeToken, hex: string | undefined) =>
    setOverrides((current) => ({
      ...current,
      [mode]:
        hex === undefined
          ? omit(current[mode], [token])
          : { ...current[mode], [token]: hex },
    }));

  const choosePreset = (name: PresetName) => {
    setPreset(name);
    setOverrides({ dark: {}, light: {} });
    setRadius(null);
  };

  const chooseColor = (name: ColorName | null) => {
    setColor(name);
    setOverrides((current) => ({
      dark: omit(current.dark, ACCENT_TOKENS),
      light: omit(current.light, ACCENT_TOKENS),
    }));
  };

  const resetAll = () => {
    setPreset("default");
    setColor(null);
    setRadius(null);
    setOverrides({ dark: {}, light: {} });
  };

  const presetRadius = baseValue(config, mode, "--radius" as ThemeToken);
  const css = themeCss(themeOf(config));
  const themeTarget = customized
    ? `${REGISTRY_URL}/custom/${encoded}.json`
    : "@editorcn/theme";
  const hasTheme = customized || preset !== "default" || color !== null;

  return (
    <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <style>{overridesCss(overrides, radius)}</style>
      <aside className="lg:sticky lg:top-[calc(var(--top-spacing,0px)+5rem)] lg:self-start">
        <div className="rounded-xl border border-border/60 bg-muted/50 p-1">
          <div className="flex items-center justify-between px-3 py-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Theme</span>
            <button
              className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 font-medium outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
              onClick={resetAll}
              type="button"
            >
              <RotateCcwIcon aria-hidden className="size-3" />
              Reset
            </button>
          </div>
          <div className="flex flex-col gap-6 rounded-lg border border-border/60 bg-card p-4">
            <Section title="Preset">
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((item) => (
                  <button
                    aria-pressed={preset === item.name}
                    className={cn(
                      chipClass,
                      preset === item.name && selectedChipClass
                    )}
                    key={item.name}
                    onClick={() => choosePreset(item.name)}
                    title={item.description}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {PRESETS.find((item) => item.name === preset)?.description}
              </p>
            </Section>

            <Section title="Accent color">
              <div className="flex flex-wrap gap-1.5">
                <button
                  aria-pressed={color === null}
                  className={cn(chipClass, color === null && selectedChipClass)}
                  onClick={() => chooseColor(null)}
                  type="button"
                >
                  Preset
                </button>
                {COLORS.map((item) => (
                  <button
                    aria-pressed={color === item.name}
                    className={cn(
                      chipClass,
                      color === item.name && selectedChipClass
                    )}
                    key={item.name}
                    onClick={() => chooseColor(item.name)}
                    type="button"
                  >
                    <Swatch color={item.name} />
                    {item.label}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Radius">
              <div className="flex flex-wrap gap-1.5">
                <button
                  aria-pressed={radius === null}
                  className={cn(
                    chipClass,
                    radius === null && selectedChipClass
                  )}
                  onClick={() => setRadius(null)}
                  title={presetRadius}
                  type="button"
                >
                  Preset
                </button>
                {RADII.map((value) => (
                  <button
                    aria-pressed={radius === value}
                    className={cn(
                      chipClass,
                      "tabular-nums",
                      radius === value && selectedChipClass
                    )}
                    key={value}
                    onClick={() => setRadius(value)}
                    type="button"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </Section>

            <Section
              action={
                <div className="flex h-7 items-center rounded-lg border border-border/60 bg-background p-0.5">
                  {(["light", "dark"] as const).map((value) => (
                    <button
                      aria-pressed={mode === value}
                      className={cn(
                        segmentClass,
                        "h-6",
                        mode === value && "bg-muted text-foreground"
                      )}
                      key={value}
                      onClick={() => setTheme(value)}
                      type="button"
                    >
                      {value === "light" ? "Light" : "Dark"}
                    </button>
                  ))}
                </div>
              }
              title="Colors"
            >
              <div className="-mx-1.5 flex flex-col">
                {THEME_TOKENS.map((token) => (
                  <TokenRow
                    base={baseValue(config, mode, token.key)}
                    key={token.key}
                    label={token.label}
                    onChange={(hex) => setToken(token.key, hex)}
                    onReset={() => setToken(token.key, undefined)}
                    value={overrides[mode][token.key]}
                  />
                ))}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Light and dark colors are set separately. Switch the mode to
                edit the other one.
              </p>
            </Section>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <div className="rounded-xl border border-border/60 bg-muted/50 p-1">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="flex h-8 items-center rounded-lg border border-border/60 bg-background p-0.5">
              {PREVIEWS.map((item) => (
                <button
                  aria-pressed={preview === item.name}
                  className={cn(
                    segmentClass,
                    preview === item.name && "bg-muted text-foreground"
                  )}
                  key={item.name}
                  onClick={() => setPreview(item.name)}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <CopyButton
              className="h-8 gap-1.5 rounded-lg px-2.5 text-xs font-medium"
              value={() => window.location.href}
              variant="ghost"
            >
              Copy link
            </CopyButton>
          </div>
          <div className="rounded-lg border border-border/60 bg-background px-3 py-8 sm:px-8 sm:py-12">
            <div
              className="mx-auto max-w-3xl [&_.block-editor-content]:max-h-[32rem] [&_.block-editor-content]:overflow-y-auto [&_.rte-content]:max-h-[28rem] [&_.rte-content]:overflow-y-auto"
              key={preview}
            >
              <TemplateDemo name={preview} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-muted/50 p-1">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="flex h-8 items-center rounded-lg border border-border/60 bg-background p-0.5">
              {(
                [
                  ["install", "Install"],
                  ["css", "CSS"],
                ] as const
              ).map(([value, label]) => (
                <button
                  aria-pressed={output === value}
                  className={cn(
                    segmentClass,
                    output === value && "bg-muted text-foreground"
                  )}
                  key={value}
                  onClick={() => setOutput(value)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-5 rounded-lg border border-border/60 bg-card p-4 sm:p-5">
            {output === "install" ? (
              <>
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold">Components</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    The editors install in the{" "}
                    {PRESETS.find((item) => item.name === preset)?.label}{" "}
                    preset. Every editorcn item they depend on comes in the same
                    preset.
                  </p>
                  <CodeBlockCommand
                    {...commandsFor("@editorcn/editor @editorcn/block-editor")}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold">Theme</h3>
                  {hasTheme ? (
                    <>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Writes these colors and the radius into your CSS file
                        and replaces any values you have for the same variables.
                      </p>
                      <CodeBlockCommand
                        copyEvent="copy_registry_command"
                        {...commandsFor(themeTarget)}
                      />
                    </>
                  ) : (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      The default preset uses your own theme, so there is
                      nothing to install. Pick a preset, an accent color or
                      change a color to get a theme.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="relative">
                {css ? (
                  <>
                    <pre className="max-h-[28rem] overflow-auto rounded-lg border border-border/60 bg-muted/40 p-4 font-mono text-xs leading-relaxed">
                      <code>{css}</code>
                    </pre>
                    <CopyButton
                      className="absolute top-2 right-2 size-7 rounded-md"
                      event="copy_theme_code"
                      value={css}
                    />
                  </>
                ) : (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    The default preset uses your own theme, so there is no CSS
                    to add yet.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
