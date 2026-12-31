import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const contentPrefix = "@editorcn/content/";
const importPattern = /^@import\s+["']([^"']+)["'];[ \t]*\n?/gm;

const readCss = (path: string) =>
  `${readFileSync(path, "utf-8").replaceAll("\r\n", "\n").trimEnd()}\n`;

export const inlineCssImports = (
  css: string,
  label: string,
  preset?: string
): string =>
  css.replaceAll(importPattern, (_statement, specifier: string) => {
    if (!specifier.startsWith(contentPrefix)) {
      throw new Error(
        `${label}: can't inline @import "${specifier}". Only ${contentPrefix}* is supported.`
      );
    }
    const path = resolve(
      root,
      "packages/content/src",
      specifier.slice(contentPrefix.length)
    );
    const override =
      preset === undefined
        ? undefined
        : resolve(dirname(path), preset, basename(path));
    return override && existsSync(override)
      ? `${readCss(path)}\n${readCss(override)}`
      : readCss(path);
  });

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const [from, to] = process.argv.slice(2);
  if (!(from && to)) {
    throw new Error("Usage: node scripts/inline-css.ts <from.css> <to.css>");
  }
  writeFileSync(to, inlineCssImports(readFileSync(from, "utf-8"), from));
}
