import { PluginKey } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";
import { useContext } from "react";

import { RichTextEditorContext } from "../core/context";
import { DEFAULT_LABELS } from "../core/labels";
import { Button, Icon } from "../ui";

interface AiChain {
  aiOpen(): AiChain;
  run(): boolean;
  setMeta(key: PluginKey, value: unknown): AiChain;
}

export const bubbleMenuPluginKey = new PluginKey("richTextEditorBubbleMenu");

export const isAiOpen = (editor: Editor) => {
  const plugin = editor.state.plugins.find(
    (item) => (item as unknown as { key: string }).key === "ai$"
  );
  return Boolean(
    (plugin?.getState(editor.state) as { open?: boolean } | undefined)?.open
  );
};

export const AiButton = ({ editor }: { editor: Editor }) => {
  const labels = useContext(RichTextEditorContext)?.labels ?? DEFAULT_LABELS;

  return (
    <Button
      className="rte-bubble-ai-btn gap-1.5"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() =>
        (editor.chain() as unknown as AiChain)
          .aiOpen()
          .setMeta(bubbleMenuPluginKey, "hide")
          .run()
      }
    >
      <Icon>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="rte-editor-icon"
        >
          <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
          <path d="M20 3v4" />
          <path d="M22 5h-4" />
          <path d="M4 17v2" />
          <path d="M5 18H3" />
        </svg>
      </Icon>
      {labels.askAiControlLabel}
    </Button>
  );
};
