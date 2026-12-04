import { fileURLToPath } from "node:url";

import { createMDX } from "fumadocs-mdx/next";
import "@editorcn/env/web";

const presetLoader = fileURLToPath(
  import.meta.resolve("../../scripts/preset-loader.cjs")
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  // typedRoutes: true, // disabled due to Next.js 16 bug with @base-ui/react Form types
  reactCompiler: true,
  redirects() {
    return [
      { destination: "/docs/templates", permanent: true, source: "/templates" },
      // Custom controls were replaced by the extensions docs.
      {
        destination: "/docs/extensions.md",
        permanent: true,
        source: "/docs/custom-controls.md",
      },
      {
        destination: "/docs/extensions/table",
        permanent: true,
        source: "/docs/custom-controls/table",
      },
      {
        destination: "/docs/extensions/image-placeholder",
        permanent: true,
        source: "/docs/custom-controls/image",
      },
      {
        destination: "/docs/extensions",
        permanent: true,
        source: "/docs/custom-controls/:path*",
      },
    ];
  },
  rewrites() {
    return [
      {
        destination: "/llms.mdx/docs/:path*",
        source: "/docs/:path*.md",
      },
      {
        destination: "/r/styles/base-nova/:path*",
        source: "/r/styles/base-:style/:path*",
      },
      {
        destination: "/r/styles/radix-nova/:path*",
        source: "/r/styles/:style((?!base-|aria-)[^/]+)/:path*",
      },
    ];
  },
  transpilePackages: ["@editorcn/extensions", "@editorcn/editor"],
  turbopack: {
    rules: Object.fromEntries(
      ["ts", "tsx"].map((ext) => [
        `*.${ext}`,
        {
          as: `*.${ext}`,
          condition: {
            all: [{ path: /^packages\// }, { content: /ec-[a-z0-9]/ }],
          },
          loaders: [presetLoader],
        },
      ])
    ),
  },
};

const withMDX = createMDX();
export default withMDX(nextConfig);
