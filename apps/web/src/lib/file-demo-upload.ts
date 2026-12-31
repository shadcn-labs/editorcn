import type { FileOptions } from "@editorcn/extensions/file";

const STEPS = 12;
const STEP_MS = 100;

const wait = (ms: number) => {
  const { promise, resolve } = Promise.withResolvers<boolean>();
  setTimeout(() => resolve(true), ms);
  return promise;
};

export const getDemoFileUrl: FileOptions["getUrl"] = ({ id }) =>
  id?.startsWith("blob:") || id?.startsWith("/") ? id : undefined;

export const submitDemoFile: FileOptions["onSubmit"] = async (
  file,
  signal,
  onProgress
) => {
  for (let step = 1; step <= STEPS; step += 1) {
    // eslint-disable-next-line no-await-in-loop
    await wait(STEP_MS);
    signal.throwIfAborted();
    onProgress((step / STEPS) * 100);
  }
  return {
    id: URL.createObjectURL(file),
    mime: file.type,
    name: file.name,
    size: file.size,
  };
};
