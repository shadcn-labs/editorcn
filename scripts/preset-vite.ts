import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import type * as Presets from "./presets.ts";

const presetsModule = pathToFileURL(
  resolve(process.cwd(), "../../scripts/presets.ts")
).href;

const sourceFile = /\/packages\/[^/]+\/src\/.*\.tsx?$/;

export const presetVitePlugin = () => {
  const presets = import(presetsModule) as Promise<typeof Presets>;
  return {
    enforce: "pre" as const,
    name: "editorcn-preset",
    async transform(code: string, id: string) {
      if (!sourceFile.test(id)) {
        return null;
      }
      const { defaultPreset, inlinePresetClasses, loadPreset } = await presets;
      return {
        code: inlinePresetClasses(code, id, loadPreset(defaultPreset)),
        map: null,
      };
    },
  };
};
