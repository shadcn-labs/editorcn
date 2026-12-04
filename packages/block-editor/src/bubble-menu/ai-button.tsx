import { PluginKey } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";

import { useBlockEditorContext } from "../core/context";
import { DEFAULT_ICONS } from "../icons/icons";
import { Button } from "../ui";

interface AiChain {
  aiOpen(): AiChain;
  run(): boolean;
  setMeta(key: PluginKey, value: unknown): AiChain;
}

export const bubbleMenuPluginKey = new PluginKey("blockEditorBubbleMenu");

export const isAiOpen = (editor: Editor) => {
  const plugin = editor.state.plugins.find(
    (item) => (item as unknown as { key: string }).key === "ai$"
  );
  return Boolean(
    (plugin?.getState(editor.state) as { open?: boolean } | undefined)?.open
  );
};

export const AiButton = ({ editor }: { editor: Editor }) => {
  const { labels } = useBlockEditorContext();

  return (
    <Button
      className="block-editor-ai-btn font-medium"
      onClick={() =>
        (editor.chain() as unknown as AiChain)
          .aiOpen()
          .setMeta(bubbleMenuPluginKey, "hide")
          .run()
      }
    >
      {DEFAULT_ICONS.aiIcon}
      {labels.askAiLabel}
    </Button>
  );
};
