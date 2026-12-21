import { fileURLToPath } from "node:url";

import { createMDX } from "fumadocs-mdx/next";
import "@editorcn/env/web";

const presetLoader = {
  loader: fileURLToPath(import.meta.resolve("../../scripts/preset-loader.cjs")),
  options: {
    presetsCss: fileURLToPath(import.meta.resolve("./src/styles/presets.css")),
  },
};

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
    const preset = [
      {
        key: "preset",
        type: "query",
        value: "(?<preset>(?!default$)[a-z0-9-]+)",
      },
    ];
    const color = [{ key: "color", type: "query", value: "(?<color>[a-z]+)" }];
    return {
      afterFiles: [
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
      ],
      beforeFiles: [
        {
          destination:
            "/pinned/:version/presets/:preset/styles/base-nova/:name",
          has: preset,
          source: "/r/styles/base-:style/:version(v\\d+)/:name",
        },
        {
          destination:
            "/pinned/:version/presets/:preset/styles/radix-nova/:name",
          has: preset,
          source:
            "/r/styles/:style((?!base-|aria-)[^/]+)/:version(v\\d+)/:name",
        },
        {
          destination: "/pinned/:version/styles/base-nova/:name",
          source: "/r/styles/base-:style/:version(v\\d+)/:name",
        },
        {
          destination: "/pinned/:version/styles/radix-nova/:name",
          source:
            "/r/styles/:style((?!base-|aria-)[^/]+)/:version(v\\d+)/:name",
        },
        {
          destination: "/pinned/:version/presets/:preset/:name",
          has: preset,
          source: "/r/:version(v\\d+)/:name",
        },
        {
          destination: "/pinned/:version/:name",
          source: "/r/:version(v\\d+)/:name",
        },
        ...["/r/styles/:style/theme.json", "/r/theme.json"].flatMap(
          (source) => [
            {
              destination: "/r/themes/:preset-:color.json",
              has: [...preset, ...color],
              source,
            },
            {
              destination: "/r/themes/default-:color.json",
              has: color,
              source,
            },
          ]
        ),
        {
          destination: "/r/themes/:preset.json",
          has: preset,
          source: "/r/styles/:style/theme.json",
        },
        {
          destination: "/r/themes/:preset.json",
          has: preset,
          source: "/r/theme.json",
        },
        {
          destination: "/r/presets/:preset/styles/base-nova/:path*",
          has: preset,
          source: "/r/styles/base-:style/:path*",
        },
        {
          destination: "/r/presets/:preset/styles/radix-nova/:path*",
          has: preset,
          source: "/r/styles/:style((?!base-|aria-)[^/]+)/:path*",
        },
        {
          destination: "/r/presets/:preset/:name",
          has: preset,
          source: "/r/:name([^/]+\\.json)",
        },
      ],
    };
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
