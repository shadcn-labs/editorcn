import { defineConfig } from "tsup";

import { presetPlugin } from "../../scripts/preset-esbuild.ts";

export default defineConfig({
  clean: true,
  dts: true,
  entry: ["src/index.ts"],
  esbuildPlugins: [presetPlugin()],
  external: [
    "react",
    "react-dom",
    /^@tiptap\//,
    /^@base-ui\//,
    "class-variance-authority",
  ],
  format: ["esm", "cjs"],
  sourcemap: true,
});
