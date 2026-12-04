import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import type * as Presets from "./presets.ts";

const presetsModule = pathToFileURL(
  resolve(process.cwd(), "../../scripts/presets.ts")
).href;

interface PresetBuild {
  onLoad(
    options: { filter: RegExp },
    callback: (args: { path: string }) => Promise<{
      contents: string;
      loader: "ts" | "tsx";
      watchFiles: string[];
    }>
  ): void;
}

export const presetPlugin = () => ({
  name: "editorcn-preset",
  setup(build: PresetBuild) {
    const presets = import(presetsModule) as Promise<typeof Presets>;
    build.onLoad(
      { filter: /\/packages\/[^/]+\/src\/.*\.tsx?$/ },
      async (args) => {
        const { defaultPreset, inlinePresetClasses, loadPreset, presetFiles } =
          await presets;
        const source = await readFile(args.path, "utf-8");
        return {
          contents: inlinePresetClasses(
            source,
            args.path,
            loadPreset(defaultPreset)
          ),
          loader: args.path.endsWith(".tsx") ? "tsx" : "ts",
          watchFiles: presetFiles(defaultPreset),
        };
      }
    );
  },
});
