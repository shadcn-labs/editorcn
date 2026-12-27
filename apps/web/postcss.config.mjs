import { resolve } from "node:path";

import liveContent from "../../scripts/postcss-live-content.mjs";

const config = {
  plugins: [
    liveContent({ dir: resolve(process.cwd(), "src/styles/content") }),
    "@tailwindcss/postcss",
  ],
};

export default config;
