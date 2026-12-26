import { Editor } from "@tiptap/core";
import type { AnyExtension } from "@tiptap/core";
import { Image } from "@tiptap/extension-image";
import { StarterKit } from "@tiptap/starter-kit";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Ai, buildAiPrompt, createFetchTransport, getAiState } from ".";
import type { AiOptions, AiRequest, AiTransport } from ".";
import { Markdown } from "../markdown";

let editor: Editor | null = null;

/** A promise that never settles, like a request that hangs. */
const hang = () => Promise.withResolvers<never>().promise;

const partThenHang = async function* partThenHang() {
  yield "Part";
  await hang();
};

const chunks = (...parts: string[]) =>
  (async function* stream() {
    for (const part of parts) {
      await Promise.resolve();
      yield part;
    }
  })();

const create = (
  content: string,
  transport: AiTransport,
  {
    extensions = [],
    markdown = false,
    options = {},
  }: {
    extensions?: AnyExtension[];
    markdown?: boolean;
    options?: Partial<AiOptions>;
  } = {}
) => {
  editor = new Editor({
    content,
    extensions: [
      StarterKit.configure({ trailingNode: false }),
      ...extensions,
      ...(markdown ? [Markdown] : []),
      Ai.configure({ ...options, transport }),
    ],
  });
  return editor;
};

const settle = (target: Editor) =>
  vi.waitFor(() => {
    expect(["done", "error"]).toContain(getAiState(target).status);
  });

const preview = (target: Editor) =>
  target.view.dom.querySelector(".ext-ai-preview");

/** Places the cursor at the end of the first text match, or selects it. */
const select = (target: Editor, text: string, { collapse = false } = {}) => {
  let found = { from: 0, to: 0 };
  target.state.doc.descendants((node, pos) => {
    const index = node.isText ? (node.text ?? "").indexOf(text) : -1;
    if (index !== -1 && found.to === 0) {
      found = { from: pos + index, to: pos + index + text.length };
    }
  });
  target.commands.setTextSelection(
    collapse ? found.to : { from: found.from, to: found.to }
  );
};

describe("ai", () => {
  afterEach(() => {
    editor?.destroy();
    editor = null;
  });

  it("streams into a preview without touching the document", async () => {
    const target = create("<p>Hello</p>", () => chunks("New ", "line"));
    select(target, "Hello", { collapse: true });
    expect(target.commands.aiSubmit({ prompt: "Continue" })).toBeTruthy();
    expect(getAiState(target).status).toBe("streaming");
    await settle(target);
    expect(getAiState(target).text).toBe("New line");
    expect(preview(target)?.textContent).toBe("New line");
    expect(target.getHTML()).toBe("<p>Hello</p>");
  });

  it("inserts below on accept as a single undo step", async () => {
    const target = create("<p>Hello</p>", () => chunks("World"));
    select(target, "Hello", { collapse: true });
    target.commands.aiSubmit({ prompt: "Continue" });
    await settle(target);
    expect(target.commands.aiAccept()).toBeTruthy();
    expect(target.getHTML()).toBe("<p>Hello</p><p>World</p>");
    expect(getAiState(target).status).toBe("idle");
    expect(preview(target)).toBeNull();
    target.commands.undo();
    expect(target.getHTML()).toBe("<p>Hello</p>");
  });

  it("replaces an inline selection inside its paragraph", async () => {
    const target = create("<p>Hello world!</p>", () => "there");
    select(target, "world");
    target.commands.aiSubmit({ prompt: "Rewrite" });
    await settle(target);
    expect(getAiState(target).mode).toBe("replace");
    expect(
      target.view.dom.querySelector(".ext-ai-replacing")?.textContent
    ).toBe("world");
    target.commands.aiAccept();
    expect(target.getHTML()).toBe("<p>Hello there!</p>");
  });

  it("replaces an empty block instead of inserting after it", async () => {
    const target = create("<p>Intro</p><p></p>", () => "Filled");
    target.commands.setTextSelection(target.state.doc.content.size - 1);
    target.commands.aiSubmit({ prompt: "Write" });
    await settle(target);
    target.commands.aiAccept();
    expect(target.getHTML()).toBe("<p>Intro</p><p>Filled</p>");
  });

  it("parses markdown replies when the Markdown extension is installed", async () => {
    const target = create(
      "<p>Notes</p>",
      () => chunks("## Plan\n\n", "- one\n- two"),
      {
        markdown: true,
      }
    );
    select(target, "Notes", { collapse: true });
    target.commands.aiSubmit({ prompt: "Plan" });
    await settle(target);
    expect(preview(target)?.querySelector("h2")?.textContent).toBe("Plan");
    target.commands.aiAccept();
    expect(target.getHTML()).toBe(
      "<p>Notes</p><h2>Plan</h2><ul><li><p>one</p></li><li><p>two</p></li></ul>"
    );
  });

  it("sends the selection and surrounding context", async () => {
    let request: AiRequest | null = null;
    const target = create(
      "<p>Before</p><p>Pick <strong>this</strong></p><p>After</p>",
      (sent) => {
        request = sent;
        return "x";
      },
      { markdown: true }
    );
    select(target, "this");
    target.commands.aiSubmit({ prompt: "Fix", task: "fix-spelling" });
    await settle(target);
    expect(request).toMatchObject({
      mode: "replace",
      prompt: "Fix",
      selection: "**this**",
      task: "fix-spelling",
    });
    const sent = request as AiRequest | null;
    expect(sent?.before).toContain("Before");
    expect(sent?.after).toContain("After");
    expect(sent && buildAiPrompt(sent)).toContain(
      "<selection>\n**this**\n</selection>"
    );
  });

  it("keeps the selection out of the context when inserting below it", async () => {
    let request: AiRequest | null = null;
    const target = create("<p>Before</p><p>Alpha</p><p>After</p>", (sent) => {
      request = sent;
      return "x";
    });
    select(target, "Alpha");
    target.commands.aiSubmit({ mode: "insert", prompt: "Summarize" });
    await settle(target);
    expect(request).toMatchObject({
      after: "After",
      before: "Before",
      mode: "insert",
      selection: "Alpha",
    });
  });

  it("sends no context when contextLimit is 0", async () => {
    let request: AiRequest | null = null;
    const target = create(
      "<p>Before</p><p>Alpha</p><p>After</p>",
      (sent) => {
        request = sent;
        return "x";
      },
      { options: { contextLimit: 0 } }
    );
    select(target, "Alpha");
    target.commands.aiSubmit({ prompt: "Fix" });
    await settle(target);
    expect(request).toMatchObject({
      after: "",
      before: "",
      selection: "Alpha",
    });
  });

  it("shows images in the preview without loading them", async () => {
    const target = create(
      "<p>Hello</p>",
      () => "![Chart](https://example.test/leak?q=secret)",
      { extensions: [Image], markdown: true }
    );
    select(target, "Hello", { collapse: true });
    target.commands.aiSubmit({ prompt: "Add a chart" });
    await settle(target);
    expect(preview(target)?.querySelector("img")).toBeNull();
    expect(
      preview(target)?.querySelector(".ext-ai-preview-media")?.textContent
    ).toBe("Chart");
    expect(target.commands.aiAccept()).toBeTruthy();
    expect(target.getHTML()).toContain(
      'src="https://example.test/leak?q=secret"'
    );
  });

  it("keeps a finished reply when onFinish throws", async () => {
    const onError = vi.fn<NonNullable<AiOptions["onError"]>>();
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => null);
    const target = create("<p>Hello</p>", () => "x", {
      options: {
        onError,
        onFinish: () => {
          throw new Error("boom");
        },
      },
    });
    target.commands.aiSubmit({ prompt: "Go" });
    await settle(target);
    expect(getAiState(target).status).toBe("done");
    expect(onError).not.toHaveBeenCalled();
    expect(consoleError).toHaveBeenCalledWith(expect.any(Error));
    consoleError.mockRestore();
  });

  it("revises a finished reply with a follow-up prompt", async () => {
    const requests: AiRequest[] = [];
    const replies = ["First draft", "Shorter"];
    const target = create("<p>Hello world</p>", (sent) => {
      requests.push(sent);
      return replies[requests.length - 1] ?? "";
    });
    select(target, "world");
    target.commands.aiSubmit({ prompt: "Improve" });
    await settle(target);
    const { from, to } = getAiState(target);
    expect(
      target.commands.aiSubmit({ prompt: "Make it shorter" })
    ).toBeTruthy();
    await settle(target);
    expect(requests[1]).toMatchObject({
      draft: "First draft",
      mode: "replace",
      prompt: "Make it shorter",
      selection: "world",
    });
    expect(getAiState(target)).toMatchObject({ from, text: "Shorter", to });
    const [, sent] = requests;
    expect(sent && buildAiPrompt(sent)).toContain(
      "<draft>\nFirst draft\n</draft>"
    );
    target.commands.aiAccept();
    expect(target.getHTML()).toBe("<p>Hello Shorter</p>");
  });

  it("discards the preview and aborts the request", async () => {
    let signal: AbortSignal | null = null;
    const target = create("<p>Hello</p>", (_, options) => {
      ({ signal } = options);
      return hang();
    });
    target.commands.aiSubmit({ prompt: "Continue" });
    await vi.waitFor(() => expect(signal).not.toBeNull());
    expect(target.commands.aiDiscard()).toBeTruthy();
    expect((signal as AbortSignal | null)?.aborted).toBeTruthy();
    expect(getAiState(target).status).toBe("idle");
    expect(target.getHTML()).toBe("<p>Hello</p>");
  });

  it("keeps partial text when stopped and can retry", async () => {
    let calls = 0;
    const target = create("<p>Hello</p>", () => {
      calls += 1;
      return calls === 1 ? partThenHang() : "Full";
    });
    target.commands.aiSubmit({ prompt: "Continue" });
    await vi.waitFor(() => expect(getAiState(target).text).toBe("Part"));
    target.commands.aiStop();
    expect(getAiState(target)).toMatchObject({ status: "done", text: "Part" });
    target.commands.aiRetry();
    await vi.waitFor(() => expect(getAiState(target).text).toBe("Full"));
    expect(calls).toBe(2);
  });

  it("reports transport errors", async () => {
    const onError = vi.fn<(error: unknown) => void>();
    editor = new Editor({
      content: "<p>Hello</p>",
      extensions: [
        StarterKit,
        Ai.configure({
          onError,
          transport: () => Promise.reject(new Error("Rate limited")),
        }),
      ],
    });
    editor.commands.aiSubmit({ prompt: "Continue" });
    await settle(editor);
    expect(getAiState(editor)).toMatchObject({
      error: "Rate limited",
      status: "error",
    });
    expect(onError).toHaveBeenCalledOnce();
    expect(editor.commands.aiAccept()).toBeFalsy();
  });

  it("keeps the target range in place while the document changes", async () => {
    const gate = Promise.withResolvers<boolean>();
    let started = false;
    const target = create("<p>Hello world</p>", () =>
      (async function* gated() {
        started = true;
        await gate.promise;
        yield "there";
      })()
    );
    select(target, "world");
    target.commands.aiSubmit({ prompt: "Rewrite" });
    await vi.waitFor(() => expect(started).toBeTruthy());
    target.commands.insertContentAt(1, "Oh, ");
    gate.resolve(true);
    await settle(target);
    target.commands.aiAccept();
    expect(target.getHTML()).toBe("<p>Oh, Hello there</p>");
  });

  it("opens over the selection and closes only while idle", async () => {
    const target = create("<p>Hello world</p>", () => chunks("Hi"));
    select(target, "world");

    expect(target.commands.aiOpen()).toBeTruthy();
    expect(getAiState(target)).toMatchObject({ from: 7, open: true, to: 12 });
    expect(target.view.dom.querySelector(".ext-ai-selected")?.textContent).toBe(
      "world"
    );

    target.commands.aiSubmit({ prompt: "Shorter" });
    await settle(target);
    expect(target.commands.aiClose()).toBeFalsy();
    expect(getAiState(target).open).toBeTruthy();

    target.commands.aiDiscard();
    expect(getAiState(target).open).toBeFalsy();
    target.commands.aiOpen();
    expect(target.commands.aiClose()).toBeTruthy();
    expect(getAiState(target).open).toBeFalsy();
  });

  it("does nothing without a transport or prompt", () => {
    const target = create("<p>Hello</p>", () => "x");
    expect(target.commands.aiSubmit({ prompt: "  " })).toBeFalsy();
    expect(target.commands.aiAccept()).toBeFalsy();
    expect(target.commands.aiDiscard()).toBeFalsy();
  });
});

describe(createFetchTransport, () => {
  it("posts the request and streams the response body", async () => {
    const fetcher = vi.fn<typeof fetch>(() =>
      Promise.resolve(
        new Response(
          new ReadableStream({
            start(controller) {
              const encoder = new TextEncoder();
              controller.enqueue(encoder.encode("Hi "));
              controller.enqueue(encoder.encode("there"));
              controller.close();
            },
          })
        )
      )
    );
    const transport = createFetchTransport({
      api: "/api/ai",
      body: { model: "test-model" },
      fetch: fetcher,
    });
    const target = create("<p>Hello</p>", transport);
    target.commands.aiSubmit({ prompt: "Greet" });
    await settle(target);
    expect(getAiState(target).text).toBe("Hi there");
    const [url, init] = fetcher.mock.calls[0] ?? [];
    expect(url).toBe("/api/ai");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      model: "test-model",
      prompt: "Greet",
    });
  });

  it("surfaces the server's error message", async () => {
    const transport = createFetchTransport({
      api: "/api/ai",
      fetch: () =>
        Promise.resolve(
          Response.json({ error: "Missing API key" }, { status: 401 })
        ),
    });
    const target = create("<p>Hello</p>", transport);
    target.commands.aiSubmit({ prompt: "Greet" });
    await settle(target);
    expect(getAiState(target).error).toBe("Missing API key");
  });

  it("reads an object-shaped error message", async () => {
    const transport = createFetchTransport({
      api: "/api/ai",
      fetch: () =>
        Promise.resolve(
          Response.json(
            { error: { message: "Rate limited", type: "rate_limit" } },
            { status: 429 }
          )
        ),
    });
    const target = create("<p>Hello</p>", transport);
    target.commands.aiSubmit({ prompt: "Greet" });
    await settle(target);
    expect(getAiState(target).error).toBe("Rate limited");
  });

  it("keeps a plain-text error body and hides HTML ones", async () => {
    const run = async (body: string) => {
      const target = create(
        "<p>Hello</p>",
        createFetchTransport({
          api: "/api/ai",
          fetch: () => Promise.resolve(new Response(body, { status: 502 })),
        })
      );
      target.commands.aiSubmit({ prompt: "Greet" });
      await settle(target);
      const { error } = getAiState(target);
      target.destroy();
      return error;
    };
    await expect(run("Upstream timed out")).resolves.toBe("Upstream timed out");
    await expect(run("<html><body>Bad gateway</body></html>")).resolves.toBe(
      "AI request failed (502)"
    );
  });
});
