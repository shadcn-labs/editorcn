import { DragHandle } from "@tiptap/extension-drag-handle-react";
import type { Node } from "@tiptap/pm/model";
import { EditorContent } from "@tiptap/react";
import { useCallback, useRef } from "react";

import { BottomBar } from "./bottom-bar";
import { BubbleMenu } from "./bubble-menu";
import { BlockEditorProvider, useBlockEditorContext } from "./core/context";
import type { BlockEditorProps } from "./core/types";
import { IconPlaceholder } from "./icons/icon-placeholder";
import { LinkMenu } from "./link/link-menu";
import { cn } from "./ui/utils";

const computePositionConfig = {
  placement: "left-start",
  strategy: "absolute",
} as const;

const BlockEditorDragHandle = () => {
  const { editor, icons } = useBlockEditorContext();
  const dragNodeRef = useRef<{ node: Node; pos: number } | null>(null);

  const handleNodeChange = useCallback(
    ({ node, pos }: { node: Node | null; pos: number }) => {
      dragNodeRef.current = node ? { node, pos } : null;
    },
    []
  );

  const handleAdd = useCallback(() => {
    const dragNode = dragNodeRef.current;
    if (!dragNode || !editor || editor.isDestroyed) {
      return;
    }

    const { node, pos } = dragNode;
    if (node.type.spec.code || node.isLeaf) {
      return;
    }

    editor
      .chain()
      .focus(pos + 1)
      .insertContent("/")
      .run();
  }, [editor]);

  if (!editor) {
    return null;
  }

  return (
    <DragHandle
      className="drag-handle flex ec-block-editor-drag-handle cursor-grab items-center active:cursor-grabbing [@media(hover:none)_and_(pointer:coarse)]:hidden [&_.block-editor-drag-handle-icon]:inline-flex [&_.block-editor-drag-handle-icon]:items-center [&_.block-editor-drag-handle-icon]:justify-center"
      computePositionConfig={computePositionConfig}
      editor={editor}
      onNodeChange={handleNodeChange}
    >
      <button
        type="button"
        aria-label="Add block"
        className="block-editor-add-block inline-flex ec-block-editor-add-block cursor-pointer items-center justify-center"
        onClick={handleAdd}
        onDragStart={(event) => event.preventDefault()}
      >
        <IconPlaceholder
          lucide="Plus"
          tabler="IconPlus"
          hugeicons="PlusSignIcon"
          phosphor="PlusIcon"
          remixicon="RiAddLine"
        />
      </button>
      {icons.dragHandleIcon}
    </DragHandle>
  );
};

const BlockEditorContent = () => {
  const { editor, preset } = useBlockEditorContext();

  return (
    <div className="block-editor relative flex flex-1 flex-col ec-block-editor">
      {editor && editor.isEditable && <BlockEditorDragHandle />}
      {editor && editor.isEditable && <BubbleMenu editor={editor} />}
      <EditorContent
        editor={editor}
        className="block-editor-content editorcn-content flex-1 ec-block-editor-content"
        data-preset={preset}
        spellCheck={false}
      />
      {editor && editor.isEditable && <BottomBar editor={editor} />}
    </div>
  );
};

const BlockEditorRoot = ({
  bubbleMenuItems,
  editor,
  children,
  className,
  labels,
  icons,
  preset,
}: BlockEditorProps) => (
  <BlockEditorProvider
    bubbleMenuItems={bubbleMenuItems}
    editor={editor}
    labels={labels}
    icons={icons}
    preset={preset}
  >
    <div
      className={cn(
        "block-editor relative flex flex-col ec-block-editor",
        className
      )}
    >
      {children ?? <BlockEditorContent />}
      <LinkMenu editor={editor} />
    </div>
  </BlockEditorProvider>
);

export const BlockEditor = Object.assign(BlockEditorRoot, {
  BottomBar,
  BubbleMenu,
  Content: BlockEditorContent,
  LinkMenu,
});
