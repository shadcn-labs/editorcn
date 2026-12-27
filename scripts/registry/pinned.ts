import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { outDir, pinnedDir, pinnedVersions } from "./config.ts";

const ITEM_URL =
  /^(https:\/\/www\.rtecn\.space\/r\/(?:[^?]+\/)?)([a-z\d-]+\.json(?:\?.*)?)$/;
const ARCHIVE =
  "https://codeload.github.com/shadcn-labs/editorcn/tar.gz/refs/tags";
const ATTEMPTS = 3;

const root = resolve(import.meta.dirname, "../..");
const STAMP = ".source";
const stamp = createHash("sha256")
  .update(readFileSync(import.meta.filename))
  .digest("hex");

const download = async (version: string, attempt = 1): Promise<Buffer> => {
  try {
    const response = await fetch(`${ARCHIVE}/${version}`);
    if (!response.ok) {
      throw new Error(`GitHub answered ${response.status}`);
    }
    return Buffer.from(await response.arrayBuffer());
  } catch (error) {
    if (attempt === ATTEMPTS) {
      throw new Error(`Could not download registry version ${version}`, {
        cause: error,
      });
    }
    return download(version, attempt + 1);
  }
};

const pinItem = (json: string, version: string) =>
  JSON.stringify(
    JSON.parse(json, (key, value) =>
      key === "registryDependencies" && Array.isArray(value)
        ? value.map((dependency: string) =>
            dependency.replace(ITEM_URL, `$1${version}/$2`)
          )
        : value
    )
  );

const pinVersion = async (version: string) => {
  const target = resolve(root, pinnedDir, version);
  const stampFile = join(target, STAMP);
  if (existsSync(stampFile) && readFileSync(stampFile, "utf-8") === stamp) {
    return;
  }
  const work = mkdtempSync(join(tmpdir(), "editorcn-registry-"));
  try {
    const archive = join(work, "source.tar.gz");
    writeFileSync(archive, await download(version));
    execFileSync("tar", ["-xzf", archive, "-C", work]);
    const top = readdirSync(work).find((name) => name.startsWith("editorcn-"));
    const source = join(work, top ?? "", outDir);
    const files = readdirSync(source, {
      encoding: "utf-8",
      recursive: true,
    }).filter((name) => name.endsWith(".json"));
    const partial = `${target}.partial`;
    rmSync(partial, { force: true, recursive: true });
    for (const file of files) {
      const path = join(partial, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(
        path,
        pinItem(readFileSync(join(source, file), "utf-8"), version)
      );
    }
    writeFileSync(join(partial, STAMP), stamp);
    rmSync(target, { force: true, recursive: true });
    renameSync(partial, target);
    console.log(`Pinned registry ${version}: ${files.length} files`);
  } finally {
    rmSync(work, { force: true, recursive: true });
  }
};

await Promise.all(pinnedVersions.map(pinVersion));
