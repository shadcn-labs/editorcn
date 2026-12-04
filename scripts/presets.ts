import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const presetsDir = resolve(
  import.meta.dirname,
  "../packages/content/src/presets"
);

export const defaultPreset = "default";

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

export const loadPreset = (name: string) => {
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
