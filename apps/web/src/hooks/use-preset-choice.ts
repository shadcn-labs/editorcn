import { useAtom } from "jotai";
import { atomWithStorage } from "jotai/utils";

import { COLORS, PRESETS } from "@/constants/presets";
import type { ColorName, PresetName } from "@/constants/presets";
import { useRegistryBase } from "@/hooks/use-registry-base";
import type { RegistryBase } from "@/hooks/use-registry-base";

const presetAtom = atomWithStorage<PresetName>("preset", "default");
const colorAtom = atomWithStorage<ColorName | null>("preset-color", null);

export const usePresetChoice = () => useAtom(presetAtom);

export const usePresetColor = () => useAtom(colorAtom);

export const REGISTRY_URL = "https://www.rtecn.space/r";

const ITEM_URL =
  /(https:\/\/www\.rtecn\.space\/r\/(?:styles\/[\w-]+\/)?(?!theme\.json)[\w-]+\.json)(?![?\w/-])/g;

const NAMESPACED_ITEM = /(?<![\w"/-])@editorcn\/([\w-]+)(?![\w/-])/g;

const SHADCN_ADD = /\bshadcn(?:@[\w.-]+)?\s+add\b/;

const query = (params: [string, string | null][]) => {
  const entries = params.filter((entry): entry is [string, string] =>
    Boolean(entry[1])
  );
  return entries.length > 0 ? `?${new URLSearchParams(entries)}` : "";
};

export const presetCommandKind = (command: string) => {
  if (!SHADCN_ADD.test(command)) {
    return;
  }
  if (/@editorcn\/theme(?![\w-])/.test(command)) {
    return "theme";
  }
  if (
    new RegExp(ITEM_URL.source).test(command) ||
    new RegExp(NAMESPACED_ITEM.source).test(command)
  ) {
    return "item";
  }
};

export const withPreset = (
  command: string,
  {
    base,
    color,
    preset,
  }: { base: RegistryBase; color: ColorName | null; preset: PresetName }
) => {
  const presetParam = preset === "default" ? null : preset;
  if (!SHADCN_ADD.test(command)) {
    return command;
  }
  return command
    .replaceAll(NAMESPACED_ITEM, (match, name: string) => {
      if (name === "theme") {
        const params = query([
          ["preset", presetParam],
          ["color", color],
        ]);
        return params ? `"${REGISTRY_URL}/theme.json${params}"` : match;
      }
      return presetParam
        ? `"${REGISTRY_URL}/styles/${base}-nova/${name}.json?preset=${presetParam}"`
        : match;
    })
    .replaceAll(
      ITEM_URL,
      (url: string, _match: string, offset: number, full: string) => {
        if (!presetParam) {
          return url;
        }
        const withParam = `${url}?preset=${presetParam}`;
        return full[offset - 1] === '"' ? withParam : `"${withParam}"`;
      }
    );
};

export const presetLabel = (preset: PresetName, color: ColorName | null) =>
  [
    PRESETS.find((item) => item.name === preset)?.label,
    COLORS.find((item) => item.name === color)?.label,
  ]
    .filter(Boolean)
    .join(" · ");

export const usePresetCommand = () => {
  const [preset] = usePresetChoice();
  const [color] = usePresetColor();
  const [base] = useRegistryBase();
  return {
    apply: (command: string) => withPreset(command, { base, color, preset }),
    label: preset === "default" ? null : presetLabel(preset, null),
  };
};
