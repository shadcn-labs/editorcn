"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  MoonIcon,
  PipetteIcon,
  RotateCcwIcon,
  SunIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { CodeBlockCommand } from "@/components/code-block-command";
import { CopyButton } from "@/components/copy-button";
import { TemplateDemo } from "@/components/template-demo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { PACKAGE_RUNNERS } from "@/constants/package-managers";
import { COLORS, PRESETS } from "@/constants/presets";
import type { ColorName, PresetName, ThemeVars } from "@/constants/presets";
import {
  REGISTRY_URL,
  usePresetChoice,
  usePresetColor,
} from "@/hooks/use-preset-choice";
import { useRootAttribute } from "@/hooks/use-root-attribute";
import {
  EMPTY_CONFIG,
  RADIUS_RANGE,
  SPACING_RANGE,
  TOKEN_GROUPS,
  decodeConfig,
  encodeConfig,
  fullVars,
  isCustomized,
  isHex,
  presetOf,
  presetRadius,
  themeCss,
  themeOf,
  toHex,
} from "@/lib/custom-theme";
import type {
  Mode,
  ThemeConfig,
  ThemeToken,
  Tint,
  TokenOverrides,
} from "@/lib/custom-theme";
import { cn } from "@/lib/utils";

const PREVIEW_GROUPS = [
  {
    items: [
      { label: "Toolbar editor", name: "full-editor" },
      { label: "Block editor", name: "full-block-editor" },
    ],
    label: "Editors",
  },
  {
    items: [
      { label: "Simple document editor", name: "simple-document-editor" },
      { label: "Note page", name: "note-page" },
      { label: "Email composer", name: "email-composer" },
      { label: "Comment box", name: "comment-box" },
      { label: "Rich text field", name: "rich-text-field" },
    ],
    label: "Templates",
  },
] as const;

type PreviewName = (typeof PREVIEW_GROUPS)[number]["items"][number]["name"];

const PREVIEWS: { label: string; name: PreviewName }[] = PREVIEW_GROUPS.flatMap(
  (group): { label: string; name: PreviewName }[] => [...group.items]
);

const previewLabel = (name: PreviewName) =>
  PREVIEWS.find((item) => item.name === name)?.label ?? name;

const ACCENT_TOKENS: ThemeToken[] = [
  "--primary",
  "--primary-foreground",
  "--accent",
  "--accent-foreground",
  "--secondary",
  "--secondary-foreground",
  "--ring",
  "--selection",
  "--selection-foreground",
];

const HUE_TRACK = `linear-gradient(to right, ${Array.from(
  { length: 13 },
  (_, index) => `oklch(0.72 0.14 ${index * 30})`
).join(", ")})`;

const DEFAULT_TINT: Tint = { amount: 0, hue: 250 };

const omit = (vars: TokenOverrides, tokens: ThemeToken[]): TokenOverrides =>
  Object.fromEntries(
    Object.entries(vars).filter(([key]) => !tokens.includes(key as ThemeToken))
  );

const commandsFor = (target: string) => ({
  __bun__: `${PACKAGE_RUNNERS.bun} shadcn@latest add ${target}`,
  __npm__: `${PACKAGE_RUNNERS.npm} shadcn@latest add ${target}`,
  __pnpm__: `${PACKAGE_RUNNERS.pnpm} shadcn@latest add ${target}`,
  __yarn__: `${PACKAGE_RUNNERS.yarn} shadcn@latest add ${target}`,
});

const liveRule = (selector: string, vars: ThemeVars) => {
  const entries = Object.entries(vars).filter(([key]) => key !== "--spacing");
  return entries.length > 0
    ? `${selector}{${entries.map(([key, value]) => `${key}:${value}`).join(";")}}`
    : "";
};

const liveCss = (config: ThemeConfig) => {
  const { dark, light } = themeOf(config);
  return `${liveRule("html:not(.dark)[data-playground]", light)}${liveRule("html.dark[data-playground]", dark)}`;
};

const modeVars = (
  name: string,
  light: string | undefined,
  dark: string | undefined
) => ({ [`--${name}-dark`]: dark, [`--${name}-light`]: light });

const segmentClass =
  "inline-flex h-6 items-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none";

const quietButtonClass =
  "inline-flex items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 ease-out outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none";

const ResetButton = ({
  label,
  onClick,
  visible,
}: {
  label: string;
  onClick: () => void;
  visible: boolean;
}) => (
  <button
    aria-label={label}
    className={cn(quietButtonClass, "size-6", !visible && "invisible")}
    onClick={onClick}
    title={label}
    type="button"
  >
    <RotateCcwIcon aria-hidden className="size-3.5" />
  </button>
);

const ControlSection = ({
  action,
  children,
  title,
  value,
}: {
  action?: ReactNode;
  children: ReactNode;
  title: string;
  value?: ReactNode;
}) => (
  <section className="flex flex-col gap-3 p-4">
    <div className="flex h-6 items-center justify-between gap-2">
      <h2 className="text-sm font-medium">{title}</h2>
      <div className="flex items-center gap-1.5">
        {value === undefined ? null : (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {value}
          </span>
        )}
        {action}
      </div>
    </div>
    {children}
  </section>
);

const PresetCard = ({
  name,
  onSelect,
  selected,
}: {
  name: PresetName;
  onSelect: () => void;
  selected: boolean;
}) => {
  const preset = PRESETS.find((item) => item.name === name) ?? PRESETS[0];
  const light = preset.base.light as ThemeVars;
  const dark = preset.base.dark as ThemeVars;
  const style = {
    ...modeVars("bg", light["--background"], dark["--background"]),
    ...modeVars("fg", light["--foreground"], dark["--foreground"]),
    ...modeVars("muted", light["--muted"], dark["--muted"]),
    ...modeVars("primary", light["--primary"], dark["--primary"]),
    ...modeVars("line", light["--border"], dark["--border"]),
    "--card-radius": `min(${light["--radius"] ?? "0.625rem"}, 0.5rem)`,
  } as CSSProperties;
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-border/60 bg-background p-1.5 text-left transition-colors duration-150 ease-out outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none",
        selected && "border-foreground/40 bg-muted/50"
      )}
      onClick={onSelect}
      style={style}
      title={preset.description}
      type="button"
    >
      <span
        aria-hidden
        className="flex h-12 flex-col justify-between rounded-md border border-(--line-light) bg-(--bg-light) p-2 dark:border-(--line-dark) dark:bg-(--bg-dark)"
      >
        <span className="h-1.5 w-3/4 rounded-full bg-(--fg-light) opacity-80 dark:bg-(--fg-dark)" />
        <span className="flex items-center gap-1">
          <span className="h-3.5 w-7 rounded-(--card-radius) bg-(--primary-light) dark:bg-(--primary-dark)" />
          <span className="h-3.5 flex-1 rounded-(--card-radius) bg-(--muted-light) dark:bg-(--muted-dark)" />
        </span>
      </span>
      <span className="flex items-center justify-between px-0.5 text-xs font-medium">
        {preset.label}
        {selected ? <CheckIcon aria-hidden className="size-3.5" /> : null}
      </span>
    </button>
  );
};

const AccentSwatch = ({
  dark,
  label,
  light,
  onSelect,
  selected,
}: {
  dark: string | undefined;
  label: string;
  light: string | undefined;
  onSelect: () => void;
  selected: boolean;
}) => (
  <button
    aria-label={label}
    aria-pressed={selected}
    className={cn(
      "size-7 rounded-full border border-border/60 bg-(--swatch-light) ring-offset-2 ring-offset-card transition-shadow duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none dark:bg-(--swatch-dark)",
      selected && "ring-2 ring-foreground/70"
    )}
    onClick={onSelect}
    style={modeVars("swatch", light, dark) as CSSProperties}
    title={label}
    type="button"
  />
);

const HexField = ({
  label,
  onCommit,
  value,
}: {
  label: string;
  onCommit: (hex: string) => void;
  value: string;
}) => {
  const [draft, setDraft] = useState(value);
  const [editing, setEditing] = useState(false);
  const commit = () => {
    setEditing(false);
    const next = draft.startsWith("#") ? draft : `#${draft}`;
    if (isHex(next) && next.toLowerCase() !== value) {
      onCommit(next.toLowerCase());
    }
  };
  return (
    <input
      aria-label={`${label} hex`}
      className="h-7 w-[5.5rem] rounded-md border border-transparent bg-transparent px-1.5 font-mono text-xs text-muted-foreground tabular-nums outline-none hover:border-border/60 focus-visible:border-border focus-visible:bg-background focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30"
      maxLength={9}
      onBlur={commit}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={() => {
        setDraft(value);
        setEditing(true);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.currentTarget.blur();
        }
      }}
      spellCheck={false}
      value={editing ? draft : value}
    />
  );
};

const TokenRow = ({
  label,
  onChange,
  onReset,
  overridden,
  value,
}: {
  label: string;
  onChange: (hex: string) => void;
  onReset: () => void;
  overridden: boolean;
  value: string;
}) => {
  const hex = toHex(value) ?? "#000000";
  const alpha = hex.length === 9 ? hex.slice(7) : "";
  return (
    <div className="flex h-8 items-center gap-2 rounded-md pr-0.5 pl-1.5 hover:bg-muted/50">
      <label className="relative size-5 shrink-0 cursor-pointer overflow-hidden rounded-sm border border-border/60">
        <span
          aria-hidden
          className="absolute inset-0"
          style={{ background: hex }}
        />
        <input
          aria-label={label}
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(event) => onChange(`${event.target.value}${alpha}`)}
          type="color"
          value={hex.slice(0, 7)}
        />
      </label>
      <span className="min-w-0 flex-1 truncate text-sm">{label}</span>
      <HexField label={label} onCommit={onChange} value={hex} />
      <ResetButton
        label={`Reset ${label}`}
        onClick={onReset}
        visible={overridden}
      />
    </div>
  );
};

const PresetSection = ({
  onSelect,
  preset,
}: {
  onSelect: (name: PresetName) => void;
  preset: PresetName;
}) => (
  <ControlSection title="Preset">
    <div className="grid grid-cols-2 gap-2">
      {PRESETS.map((item) => (
        <PresetCard
          key={item.name}
          name={item.name}
          onSelect={() => onSelect(item.name)}
          selected={preset === item.name}
        />
      ))}
    </div>
    <p className="text-xs leading-relaxed text-muted-foreground">
      {presetOf(preset).description}
    </p>
  </ControlSection>
);

const AccentSection = ({
  accent,
  color,
  current,
  onColor,
  onCustom,
  preset,
}: {
  accent: string | null;
  color: ColorName | null;
  current: string | undefined;
  onColor: (name: ColorName | null) => void;
  onCustom: (hex: string) => void;
  preset: PresetName;
}) => {
  const { base } = presetOf(preset);
  const label = accent
    ? `Custom ${accent}`
    : (COLORS.find((item) => item.name === color)?.label ?? "Preset color");
  return (
    <ControlSection
      action={
        <ResetButton
          label="Reset accent color"
          onClick={() => onColor(null)}
          visible={color !== null || accent !== null}
        />
      }
      title="Accent color"
      value={label}
    >
      <div className="flex flex-wrap gap-2">
        <AccentSwatch
          dark={(base.dark as ThemeVars)["--primary"]}
          label="Preset color"
          light={(base.light as ThemeVars)["--primary"]}
          onSelect={() => onColor(null)}
          selected={color === null && accent === null}
        />
        {COLORS.map((item) => (
          <AccentSwatch
            dark={item.theme.dark["--primary"]}
            key={item.name}
            label={item.label}
            light={item.theme.light["--primary"]}
            onSelect={() => onColor(item.name)}
            selected={color === item.name}
          />
        ))}
        <label
          className={cn(
            "relative flex size-7 cursor-pointer items-center justify-center rounded-full border border-border/60 bg-background text-muted-foreground ring-offset-2 ring-offset-card transition-shadow duration-150 ease-out focus-within:ring-2 focus-within:ring-ring/50 hover:text-foreground motion-reduce:transition-none",
            accent && "ring-2 ring-foreground/70"
          )}
          style={accent ? { background: accent } : undefined}
          title="Custom color"
        >
          {accent ? null : <PipetteIcon aria-hidden className="size-3.5" />}
          <input
            aria-label="Custom accent color"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(event) => onCustom(event.target.value)}
            type="color"
            value={accent ?? toHex(current ?? "")?.slice(0, 7) ?? "#000000"}
          />
        </label>
      </div>
    </ControlSection>
  );
};

const SliderSection = ({
  ends,
  format,
  onChange,
  range,
  title,
  value,
}: {
  ends: [string, string];
  format: (value: number) => string;
  onChange: (value: number | null) => void;
  range: { max: number; min: number; step: number };
  title: string;
  value: { base: number; current: number | null };
}) => (
  <ControlSection
    action={
      <ResetButton
        label={`Reset ${title.toLowerCase()}`}
        onClick={() => onChange(null)}
        visible={value.current !== null}
      />
    }
    title={title}
    value={format(value.current ?? value.base)}
  >
    <Slider
      aria-label={title}
      max={range.max}
      min={range.min}
      onValueChange={([next = value.base]) => onChange(next)}
      step={range.step}
      value={[value.current ?? value.base]}
    />
    <div className="flex justify-between text-[0.6875rem] text-muted-foreground">
      <span>{ends[0]}</span>
      <span>{ends[1]}</span>
    </div>
  </ControlSection>
);

const TintSection = ({
  onChange,
  tint,
}: {
  onChange: (tint: Tint | null) => void;
  tint: Tint | null;
}) => {
  const active = tint ?? DEFAULT_TINT;
  return (
    <ControlSection
      action={
        <ResetButton
          label="Reset neutral tint"
          onClick={() => onChange(null)}
          visible={tint !== null}
        />
      }
      title="Neutral tint"
      value={
        active.amount > 0
          ? `${active.hue}° · ${Math.round(active.amount * 100)}%`
          : "Off"
      }
    >
      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">Hue</span>
        <Slider
          aria-label="Tint hue"
          max={360}
          min={0}
          onValueChange={([hue = 0]) =>
            onChange({ amount: active.amount || 0.5, hue })
          }
          step={1}
          trackStyle={{ background: HUE_TRACK }}
          value={[active.hue]}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">Strength</span>
        <Slider
          aria-label="Tint strength"
          max={1}
          min={0}
          onValueChange={([amount = 0]) =>
            onChange({ amount, hue: active.hue })
          }
          step={0.05}
          value={[active.amount]}
        />
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Shifts backgrounds, text and borders toward a hue. Brand colors stay as
        they are.
      </p>
    </ControlSection>
  );
};

const ModeSwitch = ({
  mode,
  onChange,
}: {
  mode: Mode;
  onChange: (mode: Mode) => void;
}) => (
  <div className="flex h-7 items-center rounded-lg border border-border/60 bg-background p-0.5">
    {(["light", "dark"] as const).map((value) => (
      <button
        aria-pressed={mode === value}
        className={cn(
          segmentClass,
          mode === value && "bg-muted text-foreground"
        )}
        key={value}
        onClick={() => onChange(value)}
        type="button"
      >
        {value === "light" ? "Light" : "Dark"}
      </button>
    ))}
  </div>
);

const ColorsSection = ({
  current,
  mode,
  onMode,
  onToken,
  overrides,
}: {
  current: ThemeVars;
  mode: Mode;
  onMode: (mode: Mode) => void;
  onToken: (token: ThemeToken, hex?: string) => void;
  overrides: TokenOverrides;
}) => (
  <ControlSection
    action={<ModeSwitch mode={mode} onChange={onMode} />}
    title="Colors"
  >
    <div className="-mx-1.5 flex flex-col gap-3">
      {TOKEN_GROUPS.map((group) => (
        <div className="flex flex-col" key={group.label}>
          <span className="px-1.5 pb-1 text-xs text-muted-foreground">
            {group.label}
          </span>
          {group.tokens.map((token) => (
            <TokenRow
              key={token.key}
              label={token.label}
              onChange={(hex) => onToken(token.key, hex)}
              onReset={() => onToken(token.key)}
              overridden={overrides[token.key] !== undefined}
              value={current[token.key] ?? ""}
            />
          ))}
        </div>
      ))}
    </div>
  </ControlSection>
);

const PreviewPicker = ({
  onChange,
  preview,
}: {
  onChange: (name: PreviewName) => void;
  preview: PreviewName;
}) => (
  <DropdownMenu sounds>
    <DropdownMenuTrigger asChild>
      <button
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/60 bg-background px-2.5 text-sm font-medium outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50 data-[state=open]:bg-muted/50"
        type="button"
      >
        {previewLabel(preview)}
        <ChevronDownIcon
          aria-hidden
          className="size-3.5 text-muted-foreground"
        />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="min-w-52">
      {PREVIEW_GROUPS.map((group, index) => (
        <div key={group.label}>
          {index > 0 ? <DropdownMenuSeparator /> : null}
          <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
          {group.items.map(({ label, name }) => (
            <DropdownMenuItem
              key={name}
              onSelect={() => onChange(name)}
              sound="click"
            >
              {label}
              {preview === name ? (
                <CheckIcon aria-hidden className="ml-auto" />
              ) : null}
            </DropdownMenuItem>
          ))}
        </div>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

const PreviewPanel = ({
  mode,
  onMode,
  onPreview,
  preview,
  spacing,
}: {
  mode: Mode;
  onMode: (mode: Mode) => void;
  onPreview: (name: PreviewName) => void;
  preview: PreviewName;
  spacing: number | null;
}) => (
  <div className="rounded-xl border border-border/60 bg-muted/50 p-1">
    <div className="flex h-10 items-center justify-between gap-2 px-1.5">
      <PreviewPicker onChange={onPreview} preview={preview} />
      <div className="flex items-center gap-1">
        <button
          aria-label={
            mode === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          className={cn(quietButtonClass, "size-8")}
          onClick={() => onMode(mode === "dark" ? "light" : "dark")}
          type="button"
        >
          <SunIcon aria-hidden className="hidden size-4 dark:block" />
          <MoonIcon aria-hidden className="size-4 dark:hidden" />
        </button>
        <CopyButton
          className="h-8 gap-1.5 rounded-lg px-2.5 text-xs font-medium"
          value={() => window.location.href}
          variant="ghost"
        >
          Copy link
        </CopyButton>
      </div>
    </div>
    <div
      className="overflow-hidden rounded-lg border border-border/60 bg-background sm:px-8 sm:py-12"
      style={
        spacing === null
          ? undefined
          : ({ "--spacing": `${0.25 * spacing}rem` } as CSSProperties)
      }
    >
      <div
        className="mx-auto max-w-3xl max-sm:[&_.rte-root]:rounded-none! max-sm:[&_.rte-root]:border-0! max-sm:[&>*]:rounded-none max-sm:[&>*]:border-0 [&_.block-editor-content]:max-h-[32rem] [&_.block-editor-content]:overflow-y-auto [&_.rte-content]:max-h-[28rem] [&_.rte-content]:overflow-y-auto"
        key={preview}
      >
        <TemplateDemo name={preview} />
      </div>
    </div>
  </div>
);

const EmptyTheme = ({ children }: { children: ReactNode }) => (
  <p className="text-xs leading-relaxed text-muted-foreground">{children}</p>
);

const InstallSteps = ({
  hasTheme,
  preset,
  preview,
  themeTarget,
}: {
  hasTheme: boolean;
  preset: PresetName;
  preview: PreviewName;
  themeTarget: string;
}) => (
  <>
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">
        1. Add the {previewLabel(preview).toLowerCase()}
      </h3>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Installs in the {presetOf(preset).label} preset, together with every
        editorcn item it depends on.
      </p>
      <CodeBlockCommand {...commandsFor(`@editorcn/${preview}`)} />
    </div>
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">2. Add the theme</h3>
      {hasTheme ? (
        <>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Writes the colors, radius and spacing into your CSS file and
            replaces any values you have for the same variables.
          </p>
          <CodeBlockCommand
            copyEvent="copy_registry_command"
            {...commandsFor(themeTarget)}
          />
        </>
      ) : (
        <EmptyTheme>
          The default preset uses your own theme, so there is nothing to add.
          Change any setting on the left to get a theme.
        </EmptyTheme>
      )}
    </div>
  </>
);

const CssOutput = ({ css }: { css: string }) =>
  css ? (
    <div className="relative">
      <pre className="max-h-[28rem] overflow-auto rounded-lg border border-border/60 bg-muted/40 p-4 font-mono text-xs leading-relaxed">
        <code>{css}</code>
      </pre>
      <CopyButton
        className="absolute top-2 right-2 size-7 rounded-md"
        event="copy_theme_code"
        value={css}
      />
    </div>
  ) : (
    <EmptyTheme>
      The default preset uses your own theme, so there is no CSS to add yet.
    </EmptyTheme>
  );

const OutputPanel = ({
  config,
  preview,
}: {
  config: ThemeConfig;
  preview: PreviewName;
}) => {
  const [output, setOutput] = useState<"install" | "css">("install");
  const customized = isCustomized(config);
  return (
    <div className="rounded-xl border border-border/60 bg-muted/50 p-1">
      <div className="flex h-10 items-center px-1.5">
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
                "h-7 px-2.5",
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
      <div className="flex flex-col gap-6 rounded-lg border border-border/60 bg-card dark:bg-background/60 p-4 sm:p-5">
        {output === "install" ? (
          <InstallSteps
            hasTheme={
              customized || config.preset !== "default" || config.color !== null
            }
            preset={config.preset}
            preview={preview}
            themeTarget={
              customized
                ? `${REGISTRY_URL}/custom/${encodeConfig(config)}.json`
                : "@editorcn/theme"
            }
          />
        ) : (
          <CssOutput css={themeCss(themeOf(config))} />
        )}
      </div>
    </div>
  );
};

const useShareableConfig = (
  config: ThemeConfig,
  apply: (config: ThemeConfig) => void
) => {
  const [loaded, setLoaded] = useState(false);
  const encoded = useMemo(() => encodeConfig(config), [config]);
  const shareable =
    isCustomized(config) ||
    config.preset !== "default" ||
    config.color !== null;

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("config");
    const decoded = param ? decodeConfig(param) : null;
    if (decoded) {
      apply(decoded);
    }
    setLoaded(true);
  }, [apply]);

  useEffect(() => {
    if (!loaded) {
      return;
    }
    const url = new URL(window.location.href);
    if (shareable) {
      url.searchParams.set("config", encoded);
    } else {
      url.searchParams.delete("config");
    }
    window.history.replaceState(window.history.state, "", url);
  }, [encoded, loaded, shareable]);

  return loaded;
};

export const Playground = () => {
  const [preset, setPreset] = usePresetChoice();
  const [color, setColor] = usePresetColor();
  const [accent, setAccent] = useState<string | null>(null);
  const [radius, setRadius] = useState<number | null>(null);
  const [spacing, setSpacing] = useState<number | null>(null);
  const [tint, setTint] = useState<Tint | null>(null);
  const [overrides, setOverrides] = useState<
    Pick<ThemeConfig, "dark" | "light">
  >({ dark: {}, light: {} });
  const [preview, setPreview] = useState<PreviewName>("full-editor");
  const { resolvedTheme, setTheme } = useTheme();

  const config = useMemo<ThemeConfig>(
    () => ({ ...overrides, accent, color, preset, radius, spacing, tint }),
    [accent, color, overrides, preset, radius, spacing, tint]
  );

  const apply = useCallback(
    (next: ThemeConfig) => {
      setPreset(next.preset);
      setColor(next.color);
      setAccent(next.accent);
      setRadius(next.radius);
      setSpacing(next.spacing);
      setTint(next.tint);
      setOverrides({ dark: next.dark, light: next.light });
    },
    [setColor, setPreset]
  );

  const loaded = useShareableConfig(config, apply);
  const mode: Mode = loaded && resolvedTheme === "dark" ? "dark" : "light";
  const current = useMemo(() => fullVars(config, mode), [config, mode]);

  useRootAttribute(
    "data-preset-chrome",
    preset === "default" ? undefined : preset
  );
  useRootAttribute("data-preset-color", color ?? undefined);
  useRootAttribute("data-playground", "");

  const setToken = (token: ThemeToken, hex?: string) =>
    setOverrides((previous) => ({
      ...previous,
      [mode]:
        hex === undefined
          ? omit(previous[mode], [token])
          : { ...previous[mode], [token]: hex },
    }));

  const clearAccentOverrides = () =>
    setOverrides((previous) => ({
      dark: omit(previous.dark, ACCENT_TOKENS),
      light: omit(previous.light, ACCENT_TOKENS),
    }));

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <style>{liveCss(config)}</style>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-xl border border-border/60 bg-muted/50 p-1">
          <div className="flex h-9 items-center justify-between px-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Customize</span>
            <button
              className={cn(quietButtonClass, "h-6 gap-1 px-1.5 font-medium")}
              onClick={() => apply(EMPTY_CONFIG)}
              type="button"
            >
              <RotateCcwIcon aria-hidden className="size-3" />
              Reset all
            </button>
          </div>
          <div className="no-scrollbar divide-y divide-border/60 overflow-y-auto rounded-lg border border-border/60 bg-card dark:bg-background/60 lg:max-h-[calc(100svh-9rem)]">
            <PresetSection
              onSelect={(name) => {
                setPreset(name);
                setRadius(null);
                setOverrides({ dark: {}, light: {} });
              }}
              preset={preset}
            />
            <AccentSection
              accent={accent}
              color={color}
              current={current["--primary"]}
              onColor={(name) => {
                setColor(name);
                setAccent(null);
                clearAccentOverrides();
              }}
              onCustom={(hex) => {
                setColor(null);
                setAccent(hex);
                clearAccentOverrides();
              }}
              preset={preset}
            />
            <SliderSection
              ends={["Square", "Round"]}
              format={(value) => `${value}rem`}
              onChange={setRadius}
              range={RADIUS_RANGE}
              title="Radius"
              value={{ base: presetRadius(config), current: radius }}
            />
            <SliderSection
              ends={["Dense", "Roomy"]}
              format={(value) => `${Math.round(value * 100)}%`}
              onChange={(value) => setSpacing(value === 1 ? null : value)}
              range={SPACING_RANGE}
              title="Spacing"
              value={{ base: 1, current: spacing }}
            />
            <TintSection onChange={setTint} tint={tint} />
            <ColorsSection
              current={current}
              mode={mode}
              onMode={setTheme}
              onToken={setToken}
              overrides={overrides[mode]}
            />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6">
        <PreviewPanel
          mode={mode}
          onMode={setTheme}
          onPreview={setPreview}
          preview={preview}
          spacing={spacing}
        />
        <OutputPanel config={config} preview={preview} />
      </div>
    </div>
  );
};
