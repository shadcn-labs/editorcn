"use client";

import { NodeViewWrapper } from "@tiptap/react";
import type { ReactNodeViewProps } from "@tiptap/react";
import {
  Check,
  Code,
  Columns2,
  Copy,
  Eye,
  Pencil,
  Trash2,
  Workflow,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";

import { useToolbar } from "../core/context";
import { useEditable } from "../core/editor-state";
import type { ExtensionLabelKey } from "../core/labels";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";
import { MermaidPreview } from "./preview";

type Layout = "code" | "split" | "preview";

const PLACEHOLDER = `graph TD
  A[Start] --> B{Is it working?}
  B -->|Yes| C[Ship it]
  B -->|No| D[Debug]
  D --> B`;

const LAYOUTS: { icon: ReactNode; label: ExtensionLabelKey; value: Layout }[] =
  [
    { icon: <Code />, label: "layoutCode", value: "code" },
    { icon: <Columns2 />, label: "layoutSplit", value: "split" },
    { icon: <Eye />, label: "layoutPreview", value: "preview" },
  ];

const IS_MAC =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.userAgent);

const ICON_BUTTON_CLASS = "ec-ext-mermaid-icon-btn";

const KBD_CLASS = "ec-ext-mermaid-kbd";

const useCopy = (text: string) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return { copied, copy };
};

interface MermaidCardProps {
  editable: boolean;
  onDelete: () => void;
  onEdit: () => void;
  selected: boolean;
  value: string;
}

const MermaidCard = ({
  editable,
  onDelete,
  onEdit,
  selected,
  value,
}: MermaidCardProps) => {
  const { copied, copy } = useCopy(value);
  const { labels } = useToolbar();

  return (
    <div
      className={cn(
        "ext-mermaid-box group/mermaid ec-ext-mermaid-box relative select-none",
        selected && "ec-ext-mermaid-box-selected"
      )}
      contentEditable={false}
      onDoubleClick={editable ? onEdit : undefined}
    >
      <div className="ext-mermaid-actions absolute top-2 right-2 z-10 flex items-center ec-ext-mermaid-actions">
        <Button
          size="icon-sm"
          className={ICON_BUTTON_CLASS}
          aria-label={labels.copySource}
          tooltip={copied ? labels.copied : labels.copySource}
          disabled={!value}
          onClick={copy}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
        {editable && (
          <>
            <Button
              size="icon-sm"
              className={ICON_BUTTON_CLASS}
              tooltip={labels.editDiagram}
              onClick={onEdit}
            >
              <Pencil />
            </Button>
            <div className="ec-ext-mermaid-toolbar-separator" />
            <Button
              size="icon-sm"
              className={cn(ICON_BUTTON_CLASS, "ec-ext-mermaid-delete")}
              tooltip={labels.deleteDiagram}
              onClick={onDelete}
            >
              <Trash2 />
            </Button>
          </>
        )}
      </div>
      <MermaidPreview value={value} className="ec-ext-mermaid-card-preview" />
    </div>
  );
};

export const MermaidView = ({
  deleteNode,
  editor,
  node,
  selected,
  updateAttributes,
}: ReactNodeViewProps<HTMLDivElement>) => {
  const editable = useEditable(editor);
  const value = (node.attrs.value as string | null) ?? "";
  const [editing, setEditing] = useState(() => editable && !value);
  const [draft, setDraft] = useState(value);
  const [layout, setLayout] = useState<Layout>("split");
  const { copied, copy } = useCopy(draft);
  const { labels } = useToolbar();

  const isEditing = editing && editable;
  const lines = draft ? draft.split("\n").length : 0;
  const dirty = draft !== value;

  const startEditing = () => {
    setDraft(value);
    setEditing(true);
  };

  const apply = () => {
    updateAttributes({ value: draft.trim() ? draft : null });
    setEditing(false);
  };

  const cancel = () => {
    if (value) {
      setDraft(value);
      setEditing(false);
    } else {
      deleteNode();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      apply();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancel();
    }
  };

  if (!isEditing) {
    return (
      <NodeViewWrapper
        className="ext-mermaid ec-ext-mermaid"
        data-type="mermaid"
      >
        <MermaidCard
          editable={editable}
          selected={selected}
          value={value}
          onDelete={deleteNode}
          onEdit={startEditing}
        />
      </NodeViewWrapper>
    );
  }

  const showCode = layout !== "preview";
  const showPreview = layout !== "code";

  return (
    <NodeViewWrapper className="ext-mermaid ec-ext-mermaid" data-type="mermaid">
      <div
        className="ext-mermaid-frame ec-ext-mermaid-frame select-none"
        contentEditable={false}
      >
        <div className="ext-mermaid-header flex items-center justify-between ec-ext-mermaid-header">
          <div className="flex ec-ext-mermaid-title items-center">
            <Workflow className="ec-ext-mermaid-title-icon shrink-0" />
            <span className="hidden ec-ext-mermaid-title-text @xs/mermaid:inline">
              {labels.diagram}
            </span>
            <span className="hidden ec-ext-mermaid-title-meta @sm/mermaid:inline">
              {lines} {lines === 1 ? labels.diagramLine : labels.diagramLines}
            </span>
          </div>
          <div className="flex items-center ec-ext-mermaid-group">
            <fieldset
              className="ext-mermaid-layout ec-ext-mermaid-layout flex items-center"
              aria-label={labels.diagramLayout}
            >
              {LAYOUTS.map((option) => (
                <Button
                  key={option.value}
                  className={cn(
                    "ec-ext-mermaid-layout-option",
                    layout === option.value &&
                      "ec-ext-mermaid-layout-option-active"
                  )}
                  active={layout === option.value}
                  tooltip={labels[option.label]}
                  onClick={() => setLayout(option.value)}
                >
                  {option.icon}
                  <span className="hidden @lg/mermaid:inline">
                    {labels[option.label]}
                  </span>
                </Button>
              ))}
            </fieldset>
            <Button
              size="icon-sm"
              className={cn(
                ICON_BUTTON_CLASS,
                "ec-ext-mermaid-dialog-icon-btn"
              )}
              aria-label={labels.copySource}
              tooltip={copied ? labels.copied : labels.copySource}
              disabled={!draft}
              onClick={copy}
            >
              {copied ? <Check /> : <Copy />}
            </Button>
          </div>
        </div>
        <div
          className={cn(
            "ext-mermaid-panel grid overflow-hidden ec-ext-mermaid-panel",
            showCode && showPreview && "ec-ext-mermaid-panel-split"
          )}
        >
          {showCode && (
            <textarea
              aria-label={labels.diagramSource}
              autoFocus
              className={cn(
                "ext-mermaid-source block ec-ext-mermaid-source resize-none overflow-x-auto whitespace-pre outline-none select-text",
                showPreview && "ec-ext-mermaid-source-split"
              )}
              placeholder={PLACEHOLDER}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              wrap="off"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
            />
          )}
          {showPreview && (
            <MermaidPreview
              value={draft}
              className="ec-ext-mermaid-dialog-preview justify-center"
            />
          )}
        </div>
        <div className="ext-mermaid-footer flex items-center justify-between ec-ext-mermaid-footer">
          <div className="hidden items-center ec-ext-mermaid-shortcuts @md/mermaid:flex [@media(hover:none)_and_(pointer:coarse)]:hidden">
            <span className="flex items-center ec-ext-mermaid-group">
              <kbd className={KBD_CLASS}>{IS_MAC ? "⌘" : "Ctrl"}</kbd>
              <kbd className={KBD_CLASS}>Enter</kbd>
              <span>{labels.toApply}</span>
            </span>
            <span className="flex items-center ec-ext-mermaid-group">
              <kbd className={KBD_CLASS}>Esc</kbd>
              <span>{labels.toCancel}</span>
            </span>
          </div>
          <div className="ec-ext-mermaid-dialog-actions flex items-center">
            <Button className="ec-ext-mermaid-cancel" onClick={cancel}>
              {labels.cancel}
            </Button>
            <Button
              className="ec-ext-mermaid-save"
              disabled={!dirty && Boolean(value)}
              onClick={apply}
            >
              {labels.apply}
            </Button>
          </div>
        </div>
      </div>
    </NodeViewWrapper>
  );
};
