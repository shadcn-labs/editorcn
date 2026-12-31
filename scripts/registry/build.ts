import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";

import {
  colorNames,
  colorTheme,
  combineThemes,
  defaultPreset,
  baseContentFiles,
  liveContentCss,
  livePresetCss,
  loadPreset,
  presetNames,
  presetTheme,
  siteDataModule,
} from "../presets.ts";
import type { Theme } from "../presets.ts";
import { forBase, relocate } from "./bases.ts";
import {
  bases,
  defaultBase,
  outDir,
  presetsDir,
  styleName,
  themesDir,
} from "./config.ts";
import {
  resolveDependencies,
  resolveRegistryDependencies,
} from "./dependencies.ts";
import { discover, readText, root, sharedHomes } from "./discover.ts";
import { registryCatalog, registryItem, serialize } from "./emit.ts";
import { isScript, scanImports } from "./imports.ts";
import { mergeThemes, readTheme } from "./theme.ts";
import { transform } from "./transform.ts";
import type { BuiltItem, Item } from "./types.ts";
import { verify } from "./verify.ts";

interface Preset {
  name?: string;
  slots: Map<string, string>;
}

const build = (
  item: Item,
  discovered: Item[],
  preset: Preset,
  style?: string
): BuiltItem => {
  const files = item.files.map((file) => {
    const label = relative(root, file.source);
    const content = transform(
      relocate(readText(file.source), file),
      label,
      preset.slots,
      preset.name
    );
    const specifiers = isScript(file.source)
      ? scanImports(content, label).map(({ specifier }) => specifier)
      : [];
    return { ...file, content, specifiers };
  });
  const specifiers = files.flatMap((file) => file.specifiers);
  return {
    ...item,
    dependencies: resolveDependencies(item, specifiers),
    files,
    registryDependencies: resolveRegistryDependencies(
      item,
      specifiers,
      discovered,
      sharedHomes,
      style,
      preset.name
    ),
    theme: mergeThemes(
      item.themeFiles.map((path) => readTheme(path, relative(root, path))),
      item.meta.name
    ),
  };
};

const write = (dir: string, items: BuiltItem[]) => {
  mkdirSync(dir, { recursive: true });
  for (const item of items) {
    writeFileSync(
      resolve(dir, `${item.meta.name}.json`),
      serialize(registryItem(item))
    );
  }
  writeFileSync(
    resolve(dir, "registry.json"),
    serialize(registryCatalog(items))
  );
};

const cssVars = (vars: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(vars)
      .map(([property, value]) => [property.slice(2), value] as const)
      .toSorted(([a], [b]) => a.localeCompare(b))
  );

const capitalize = (name: string) =>
  `${name.charAt(0).toUpperCase()}${name.slice(1)}`;

const themeItem = (preset: string, { dark, light }: Theme, color?: string) => {
  const { "--radius": radius, ...darkColors } = dark;
  const title = color
    ? `${capitalize(preset)} theme in ${color}`
    : `${capitalize(preset)} theme`;
  const description = color
    ? `The colors of the ${capitalize(preset)} preset with a ${color} accent.`
    : `The colors and radius of the ${capitalize(preset)} preset.`;
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    cssVars: {
      dark: cssVars(radius === light["--radius"] ? darkColors : dark),
      light: cssVars(light),
    },
    description,
    name: "theme",
    title,
    type: "registry:theme",
  };
};

const discovered = discover();
const target = resolve(root, outDir);

const emit = (dir: string, preset: Preset) => {
  for (const base of bases) {
    const style = styleName(base);
    const variant = discovered.map((item) => forBase(item, base));
    write(
      resolve(dir, "styles", style),
      variant.map((item) => build(item, variant, preset, style))
    );
    if (base.name === defaultBase) {
      write(
        dir,
        variant.map((item) => build(item, variant, preset))
      );
    }
  }
  writeFileSync(
    resolve(dir, "styles", "index.json"),
    serialize(
      bases.map((base) => ({ label: base.label, name: styleName(base) }))
    )
  );
};

rmSync(resolve(target, presetsDir), { force: true, recursive: true });
rmSync(resolve(target, themesDir), { force: true, recursive: true });
for (const name of presetNames()) {
  const slots = loadPreset(name);
  if (name === defaultPreset) {
    emit(target, { slots });
    continue;
  }
  emit(resolve(target, presetsDir, name), { name, slots });
}
mkdirSync(resolve(target, themesDir), { recursive: true });
for (const name of presetNames()) {
  const theme = presetTheme(name);
  if (theme) {
    writeFileSync(
      resolve(target, themesDir, `${name}.json`),
      serialize(themeItem(name, theme))
    );
  }
  for (const color of colorNames()) {
    writeFileSync(
      resolve(target, themesDir, `${name}-${color}.json`),
      serialize(themeItem(name, combineThemes(theme, colorTheme(color)), color))
    );
  }
}
writeFileSync(
  resolve(root, "apps/web/src/styles/presets.css"),
  livePresetCss()
);
writeFileSync(
  resolve(root, "apps/web/src/constants/presets.generated.ts"),
  siteDataModule()
);
const liveContentDir = resolve(root, "apps/web/src/styles/content");
mkdirSync(liveContentDir, { recursive: true });
for (const file of baseContentFiles()) {
  writeFileSync(resolve(liveContentDir, file), liveContentCss(file));
}

const errors = verify(target);
if (errors.length > 0) {
  console.error(`Registry verification failed with ${errors.length} error(s):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `Built and verified ${discovered.length} registry items for ${bases.length} bases and ${presetNames().length} presets in ${outDir}`
);
