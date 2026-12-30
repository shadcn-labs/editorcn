import { Editor } from "@tiptap/core";
import { StarterKit } from "@tiptap/starter-kit";
import { createAgent } from "@ui-sdk/core/agent";
import { act } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Markdown } from "../markdown";
import { EditorAgent } from "./editor-agent";
import type { EditorAgentProps } from "./editor-agent";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let agent: ReturnType<typeof createAgent>;
let root: Root | null = null;
let editor: Editor | null = null;

const mount = async (
  content: string,
  {
    confirm,
    editable = true,
    onValueChange,
  }: {
    confirm?: string;
    editable?: boolean;
    onValueChange?: EditorAgentProps["onValueChange"];
  } = {}
) => {
  const container = document.createElement("div");
  document.body.append(container);
  editor = new Editor({
    content,
    contentType: "markdown",
    editable,
    extensions: [StarterKit, Markdown],
  });
  root = createRoot(container);
  await act(() => {
    root?.render(
      <EditorAgent
        data-agent-confirm={confirm}
        editor={editor}
        label="Release notes"
        onValueChange={onValueChange}
      />
    );
  });
  return editor;
};

const editorEntry = () =>
  agent.snapshot().find((item) => item.component === "rich-text-editor");

const run = (action: string, ...args: unknown[]) =>
  act(() => agent.act({ steps: [{ action, args, ref: "Release notes" }] }));

describe(EditorAgent, () => {
  beforeAll(() => {
    agent = createAgent();
  });

  afterEach(() => {
    act(() => root?.unmount());
    editor?.destroy();
    root = null;
    editor = null;
    document.body.innerHTML = "";
  });

  it("shows the editor to agents with its value and actions", async () => {
    await mount("# Launch\n\nShips **Friday**.");
    const entry = editorEntry();
    expect(entry).toMatchObject({
      format: "markdown",
      label: "Release notes",
      value: "# Launch\n\nShips **Friday**.",
    });
    expect(entry?.actions).toStrictEqual(
      expect.arrayContaining(["setValue", "insert", "replaceText", "undo"])
    );
  });

  it("edits the document through agent steps", async () => {
    const target = await mount("Ships Friday.");
    await run("replaceText", "Friday", "Monday");
    expect(target.getMarkdown()).toBe("Ships Monday.");
    await run("insert", "## Notes", "end");
    expect(target.getMarkdown().trimEnd()).toBe("Ships Monday.\n\n## Notes");
    await run("setValue", "- one\n- two");
    expect(target.getMarkdown().trimEnd()).toBe("- one\n- two");
    expect(editorEntry()?.value).toBe("- one\n- two");
  });

  it("reports agent edits as coming from the agent", async () => {
    const onValueChange =
      vi.fn<NonNullable<EditorAgentProps["onValueChange"]>>();
    await mount("Hello", { onValueChange });
    await run("insert", " world", "end");
    expect(onValueChange).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ source: "agent" })
    );
  });

  it("restores the document when the app cancels an agent edit", async () => {
    const target = await mount("Keep this", {
      onValueChange: (_value, details) => {
        if (details.source === "agent") {
          details.cancel();
        }
      },
    });
    await run("setValue", "Gone");
    expect(target.getMarkdown()).toBe("Keep this");
  });

  it("fails a step whose text isn't in the document", async () => {
    await mount("Hello");
    const result = await run("replaceText", "missing", "x");
    expect(result.ok).toBeFalsy();
    expect(result.error?.message).toContain("missing");
  });

  it("offers no actions while read-only", async () => {
    await mount("Hello", { editable: false });
    expect(editorEntry()?.actions).toStrictEqual([]);
  });

  it("leaves edits to a person when the editor needs confirmation", async () => {
    const target = await mount("Draft", { confirm: "Rewrites the notes" });
    expect(editorEntry()?.confirm).toBe("Rewrites the notes");
    const result = await run("setValue", "Final");
    expect(result.ok).toBeFalsy();
    expect(target.getMarkdown()).toBe("Draft");
  });

  it("undoes an agent edit on its own", async () => {
    const target = await mount("Hello");
    act(() => {
      target.commands.insertContentAt(target.state.doc.content.size - 1, "!");
    });
    await run("replaceText", "Hello!", "Bye!");
    act(() => {
      target.commands.undo();
    });
    expect(target.getMarkdown().trimEnd()).toBe("Hello!");
  });

  it("doesn't bring back a cancelled edit on undo", async () => {
    const target = await mount("Keep", {
      onValueChange: (_value, details) => {
        if (details.source === "agent") {
          details.cancel();
        }
      },
    });
    await run("setValue", "Gone");
    act(() => {
      target.commands.undo();
    });
    expect(target.getMarkdown()).not.toContain("Gone");
  });
});
