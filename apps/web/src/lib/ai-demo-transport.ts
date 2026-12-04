import type { AiRequest, AiTransport } from "@editorcn/extensions/ai";

const FALLBACK =
  "This preview runs without a model, so it plays back a sample reply. Connect a route with `createFetchTransport` to get real answers.";

const REPLIES: Record<string, string> = {
  "action-items":
    "- [ ] Draft the launch post\n- [ ] Record a short demo video\n- [ ] Share the changelog with the team",
  continue:
    "Once the reply looks right, press **Accept** to write it into the document as a single undo step, or **Discard** to leave the page as it was.",
  "fix-spelling":
    "Our editor lets you write, edit and format documents quickly, and it stays out of your way.",
  improve:
    "Write, edit and format documents quickly in an editor that stays out of your way.",
  longer:
    "Our editor lets you write, edit and format documents quickly. It stays out of your way while you work, keeps formatting one shortcut away, and turns markdown into rich text as you type.",
  shorter: "Write and format documents quickly, without distractions.",
  simplify: "Our editor helps you write and format documents fast.",
  summarize:
    "**Summary:** a fast, distraction-free editor for writing and formatting documents.",
};

const wait = (ms: number, signal: AbortSignal) => {
  const { promise, reject, resolve } = Promise.withResolvers<boolean>();
  const timer = setTimeout(() => resolve(true), ms);
  signal.addEventListener(
    "abort",
    () => {
      clearTimeout(timer);
      reject(signal.reason);
    },
    { once: true }
  );
  return promise;
};

const replyFor = (request: AiRequest) =>
  (request.task && REPLIES[request.task]) ?? FALLBACK;

export const aiDemoTransport: AiTransport = (request, { signal }) =>
  (async function* stream() {
    await wait(500, signal);
    for (const word of replyFor(request).split(/(?<= )/)) {
      await wait(35, signal);
      yield word;
    }
  })();
