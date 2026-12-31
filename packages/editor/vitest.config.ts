import { defineConfig } from "vitest/config";

import { presetVitePlugin } from "../../scripts/preset-vite.ts";

export default defineConfig({
  plugins: [presetVitePlugin()],
  test: { environment: "happy-dom" },
});
