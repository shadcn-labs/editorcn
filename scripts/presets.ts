import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

export const presetsDir = resolve(
  import.meta.dirname,
  "../packages/content/src/presets"
);

export const defaultPreset = "default";

const { twMerge } = createRequire(
  resolve(import.meta.dirname, "../packages/editor/package.json")
)("tailwind-merge") as { twMerge: (classes: string) => string };

const slotToken = /(?<![\w-])ec-[a-z0-9]+(?:-[a-z0-9]+)*(?![\w-])/g;
const entry = /"(ec-[a-z0-9]+(?:-[a-z0-9]+)*)":\s*("(?:[^"\\\n]|\\.)*")\s*,?/g;

export const presetFiles = (name: string) => {
  const dir = resolve(presetsDir, name);
  return readdirSync(dir)
    .filter((file) => file.endsWith(".ts"))
    .toSorted()
    .map((file) => resolve(dir, file));
};

const parseSlots = (source: string, label: string) => {
  const body = /[=]\s*\{([\s\S]*)\}\s*satisfies\s+PresetSlots\s*;\s*$/.exec(
    source
  )?.[1];
  if (body === undefined) {
    throw new Error(
      `${label}: expected one \`export const x = { ... } satisfies PresetSlots;\``
    );
  }
  const leftover = body.replaceAll(entry, "").trim();
  if (leftover) {
    throw new Error(
      `${label}: only "ec-*": "classes" entries are allowed, found ${leftover.slice(0, 60)}`
    );
  }
  return [...body.matchAll(entry)].map(
    ([, slot = "", value = ""]) => [slot, JSON.parse(value) as string] as const
  );
};

export const presetNames = () => [
  defaultPreset,
  ...readdirSync(presetsDir, { withFileTypes: true })
    .filter((item) => item.isDirectory() && item.name !== defaultPreset)
    .map((item) => item.name)
    .toSorted(),
];

const readSlots = (name: string) => {
  const slots = new Map<string, string>();
  for (const file of presetFiles(name)) {
    const label = `packages/content/src/presets/${name}/${file.split("/").at(-1)}`;
    for (const [slot, classes] of parseSlots(
      readFileSync(file, "utf-8"),
      label
    )) {
      if (slots.has(slot)) {
        throw new Error(`${label}: "${slot}" is defined twice`);
      }
      slots.set(slot, classes.trim().split(/\s+/).join(" "));
    }
  }
  return slots;
};

export const loadPreset = (name: string) => {
  const base = readSlots(defaultPreset);
  if (name === defaultPreset) {
    return base;
  }
  const slots = new Map(base);
  for (const [slot, classes] of readSlots(name)) {
    const inherited = base.get(slot);
    if (inherited === undefined) {
      throw new Error(
        `packages/content/src/presets/${name}: "${slot}" is not a slot of the ${defaultPreset} preset`
      );
    }
    slots.set(slot, twMerge(`${inherited} ${classes}`));
  }
  return slots;
};

const radixStates: [RegExp, string][] = [
  [/(?<![\w-])data-open:/g, "data-[state=open]:"],
  [/(?<![\w-])data-closed:/g, "data-[state=closed]:"],
];

const forRadix = (classes: string) => {
  let output = classes;
  for (const [pattern, replacement] of radixStates) {
    output = output.replaceAll(pattern, replacement);
  }
  return output;
};

export const inlinePresetClasses = (
  content: string,
  label: string,
  slots: Map<string, string> = loadPreset(defaultPreset)
) => {
  const radix = label.replaceAll("\\", "/").includes("/primitives/radix/");
  return content.replaceAll(slotToken, (slot) => {
    const classes = slots.get(slot);
    if (classes === undefined) {
      throw new Error(`${label}: the preset has no "${slot}"`);
    }
    return radix ? forRadix(classes) : classes;
  });
};

const classList = (classes: string) => classes.split(" ").filter(Boolean);

const liveExtras = (
  slot: string,
  presets: Map<string, Map<string, string>>
) => {
  const base = new Set(classList(presets.get(defaultPreset)?.get(slot) ?? ""));
  const extras: string[] = [];
  for (const [name, slots] of presets) {
    if (name === defaultPreset) {
      continue;
    }
    for (const item of classList(slots.get(slot) ?? "")) {
      if (!base.has(item)) {
        extras.push(`preset-${name}:${item}`);
      }
    }
  }
  return extras;
};

export const loadLivePresets = () =>
  new Map(presetNames().map((name) => [name, loadPreset(name)] as const));

export const livePresetFiles = () => presetNames().flatMap(presetFiles);

export const inlineLivePresets = (
  content: string,
  label: string,
  presets: Map<string, Map<string, string>> = loadLivePresets()
) => {
  const base = presets.get(defaultPreset) ?? new Map<string, string>();
  const live = new Map(
    [...base].map(([slot, classes]) => [
      slot,
      [classes, ...liveExtras(slot, presets)].join(" "),
    ])
  );
  return inlinePresetClasses(content, label, live);
};

const themeBlock = (source: string, selector: string) =>
  new RegExp(`(?:^|\\})\\s*${selector}\\s*\\{([^}]*)\\}`)
    .exec(source)?.[1]
    ?.trim() ?? "";

const declarations = (body: string) =>
  Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(
      ([, property = "", value = ""]) => [property, value.trim()] as const
    )
  );

export interface Theme {
  dark: Record<string, string>;
  light: Record<string, string>;
}

const readTheme = (file: string): Theme | undefined => {
  if (!existsSync(file)) {
    return;
  }
  const source = readFileSync(file, "utf-8");
  return {
    dark: declarations(themeBlock(source, "\\.dark")),
    light: declarations(themeBlock(source, ":root")),
  };
};

export const presetTheme = (name: string) =>
  readTheme(resolve(presetsDir, name, "theme.css"));

export const colorsDir = resolve(presetsDir, "../colors");

export const colorNames = () =>
  readdirSync(colorsDir)
    .filter((file) => file.endsWith(".css"))
    .map((file) => file.slice(0, -".css".length))
    .toSorted();

export const colorTheme = (name: string) => {
  const theme = readTheme(resolve(colorsDir, `${name}.css`));
  if (!theme) {
    throw new Error(`packages/content/src/colors has no ${name}.css`);
  }
  const light = Object.keys(theme.light).toSorted().join(",");
  if (Object.keys(theme.dark).toSorted().join(",") !== light) {
    throw new Error(
      `packages/content/src/colors/${name}.css: :root and .dark must set the same variables`
    );
  }
  return theme;
};

export const combineThemes = (...themes: (Theme | undefined)[]): Theme => ({
  dark: Object.assign({}, ...themes.map((theme) => theme?.dark)),
  light: Object.assign({}, ...themes.map((theme) => theme?.light)),
});

const ruleCss = (selector: string, vars: Record<string, string>) =>
  `${selector} {\n${Object.entries(vars)
    .map(([property, value]) => `  ${property}: ${value};`)
    .join("\n")}\n}`;

const themeCss = (name: string) => {
  const theme = presetTheme(name);
  if (!theme) {
    return [];
  }
  const scope = `[data-preset-chrome="${name}"]`;
  return [ruleCss(scope, theme.light), ruleCss(`.dark${scope}`, theme.dark)];
};

const contentFiles = (name: string) =>
  readdirSync(resolve(presetsDir, name))
    .filter(
      (file) => file.endsWith(".css") && existsSync(resolve(presetsDir, file))
    )
    .toSorted();

const splitSelectors = (selectors: string) => {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of selectors) {
    if (char === "(" || char === "[") {
      depth += 1;
    } else if (char === ")" || char === "]") {
      depth -= 1;
    }
    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current.trim());
  return parts.map((part) => part.replaceAll(/\s+/g, " "));
};

const scopedContentCss = (name: string, file: string) => {
  const label = `packages/content/src/presets/${name}/${file}`;
  const scope = `.editorcn-content[data-preset="${file.slice(0, -".css".length)}"]`;
  const source = readFileSync(resolve(presetsDir, name, file), "utf-8")
    .replaceAll("\r\n", "\n")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const leftover = source.replaceAll(/([^{}]+)\{([^{}]*)\}/g, "").trim();
  if (leftover) {
    throw new Error(
      `${label}: only plain rules are allowed, found ${leftover.slice(0, 60)}`
    );
  }
  return rules.map(([, selectors = "", body = ""]) => {
    if (selectors.trim().startsWith("@")) {
      throw new Error(`${label}: at-rules are not supported`);
    }
    const scoped = splitSelectors(selectors).map((selector) => {
      if (!selector.startsWith(`${scope} `)) {
        throw new Error(`${label}: "${selector}" must start with ${scope}`);
      }
      return `:where([data-preset-chrome="${name}"]) ${selector}`;
    });
    return `${scoped.join(",\n")} {${body.trimEnd()}\n}`;
  });
};

export const baseContentFiles = () =>
  readdirSync(presetsDir)
    .filter((file) => file.endsWith(".css"))
    .toSorted();

export const liveContentCss = (file: string) => {
  const overrides = presetNames()
    .filter(
      (name) => name !== defaultPreset && contentFiles(name).includes(file)
    )
    .flatMap((name) => scopedContentCss(name, file));
  const base = readFileSync(resolve(presetsDir, file), "utf-8")
    .replaceAll("\r\n", "\n")
    .trimEnd();
  return `${[base, ...overrides].join("\n\n")}\n`;
};

export interface PresetMeta {
  description: string;
  label: string;
}

export const presetMeta = (name: string): PresetMeta => {
  const label = `packages/content/src/presets/${name}/meta.json`;
  const file = resolve(presetsDir, name, "meta.json");
  if (!existsSync(file)) {
    throw new Error(`${label} is missing`);
  }
  const meta = JSON.parse(readFileSync(file, "utf-8")) as Partial<PresetMeta>;
  if (typeof meta.label !== "string" || typeof meta.description !== "string") {
    throw new TypeError(`${label}: needs a "label" and a "description" string`);
  }
  return { description: meta.description, label: meta.label };
};

const siteTheme = () => {
  const theme = readTheme(
    resolve(import.meta.dirname, "../packages/ui/src/styles/globals.css")
  );
  if (!theme) {
    throw new Error("packages/ui/src/styles/globals.css is missing");
  }
  return theme;
};

const pick = (vars: Record<string, string>, keys: string[]) =>
  Object.fromEntries(keys.map((key) => [key, vars[key] ?? ""] as const));

export const themeKeys = () =>
  [
    ...new Set(
      presetNames().flatMap((name) => {
        const theme = presetTheme(name);
        return theme ? Object.keys(theme.light) : [];
      })
    ),
  ].toSorted();

const capitalizeName = (name: string) =>
  `${name.charAt(0).toUpperCase()}${name.slice(1)}`;

export const siteData = () => {
  const keys = themeKeys();
  const site = siteTheme();
  return {
    colors: colorNames().map((name) => ({
      label: capitalizeName(name),
      name,
      theme: colorTheme(name),
    })),
    presets: presetNames().map((name) => {
      const theme = presetTheme(name) ?? { dark: {}, light: {} };
      return {
        ...presetMeta(name),
        base: {
          dark: pick({ ...site.light, ...site.dark, ...theme.dark }, keys),
          light: pick({ ...site.light, ...theme.light }, keys),
        },
        name,
        theme,
      };
    }),
  };
};

export const siteDataModule = () =>
  `export const SITE_PRESETS = ${JSON.stringify(siteData(), null, 2)} as const;\n`;

export const livePresetCss = (
  presets: Map<string, Map<string, string>> = loadLivePresets()
) => {
  const names = [...presets.keys()].filter((name) => name !== defaultPreset);
  const candidates = new Set<string>();
  for (const slot of presets.get(defaultPreset)?.keys() ?? []) {
    for (const item of liveExtras(slot, presets)) {
      candidates.add(item);
      candidates.add(forRadix(item));
    }
  }
  const variants = names.map(
    (name) =>
      `@custom-variant preset-${name} (&:where([data-preset-chrome="${name}"], [data-preset-chrome="${name}"] *));`
  );
  const sources = [...candidates]
    .toSorted()
    .map(
      (item) =>
        `@source inline("${item.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}");`
    );
  const themes = names.flatMap(themeCss);
  const colors = colorNames().flatMap((name) => {
    const theme = colorTheme(name);
    const scope = `[data-preset-color="${name}"]`;
    return [ruleCss(scope, theme.light), ruleCss(`.dark${scope}`, theme.dark)];
  });
  return `${[...variants, ...sources, ...themes, ...colors].join("\n")}\n`;
};
