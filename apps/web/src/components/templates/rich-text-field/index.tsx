"use client";

import { RichTextEditor } from "@editorcn/editor";
import type { JSONContent } from "@tiptap/core";
import { CharacterCount } from "@tiptap/extension-character-count";
import { Placeholder } from "@tiptap/extension-placeholder";
import { EditorState } from "@tiptap/pm/state";
import { useEditor } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import { Suspense, useEffect, useId, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { Toolbar } from "./toolbar";
import type { RichTextFieldProps } from "./types";
import { FIELD_EXTENSIONS, isSameContent } from "./utils";

import "@editorcn/editor/style.css";

// CharacterCount would reject outside content over the limit, so swap the state.
const replaceContent = (editor: Editor, content: JSONContent) => {
  editor.view.updateState(
    EditorState.create({
      doc: editor.schema.nodeFromJSON(content),
      plugins: editor.state.plugins,
    })
  );
};

const Counter = ({
  count,
  id,
  max,
}: {
  count: number;
  id: string;
  max: number;
}) => (
  <p
    className={cn(
      "text-muted-foreground ml-auto shrink-0 text-xs tabular-nums",
      count === max && "text-foreground font-medium",
      count > max && "text-destructive font-medium"
    )}
    id={id}
  >
    {count} / {max}
  </p>
);

const RichTextFieldInner = ({
  className,
  defaultValue,
  description,
  disabled = false,
  error,
  id,
  invalid,
  label,
  maxLength,
  onBlur,
  onChange,
  placeholder,
  value,
}: RichTextFieldProps) => {
  const fallbackId = useId();
  const fieldId = id ?? fallbackId;
  const isInvalid = Boolean(invalid || error);
  const [count, setCount] = useState(0);
  const latest = useRef<JSONContent | undefined>(value ?? defaultValue);

  const describedBy = [
    description && `${fieldId}-description`,
    error && `${fieldId}-error`,
    maxLength && `${fieldId}-count`,
  ]
    .filter(Boolean)
    .join(" ");

  const editor = useEditor(
    {
      content: value ?? defaultValue ?? "",
      extensions: [
        ...FIELD_EXTENSIONS,
        CharacterCount.configure({ autoTrim: false, limit: maxLength }),
        Placeholder.configure({ placeholder }),
      ],
      immediatelyRender: false,
      onBlur: () => onBlur?.(),
      onCreate: ({ editor: e }) => {
        if (latest.current && !isSameContent(latest.current, e.getJSON())) {
          replaceContent(e, latest.current);
        }
        setCount(e.storage.characterCount.characters());
      },
      onUpdate: ({ editor: e }) => {
        const json = structuredClone(e.getJSON());
        latest.current = json;
        setCount(e.storage.characterCount.characters());
        onChange?.(json);
      },
      shouldRerenderOnTransaction: false,
    },
    [maxLength, placeholder]
  );

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    editor.setOptions({
      editorProps: {
        attributes: {
          ...(describedBy && { "aria-describedby": describedBy }),
          "aria-invalid": String(isInvalid),
          "aria-labelledby": `${fieldId}-label`,
          "aria-multiline": "true",
          id: fieldId,
          role: "textbox",
        },
      },
    });
  }, [editor, describedBy, fieldId, isInvalid]);

  useEffect(() => {
    if (!editor || editor.isDestroyed || value === undefined) {
      return;
    }
    latest.current = value;
    if (!isSameContent(value, editor.getJSON())) {
      replaceContent(editor, value);
      setCount(editor.storage.characterCount.characters());
    }
  }, [editor, value]);

  return (
    <div
      className={cn("flex w-full flex-col gap-2", className)}
      data-disabled={disabled}
      data-invalid={isInvalid}
    >
      <label
        className={cn(
          "w-fit text-sm leading-none font-medium select-none",
          disabled && "opacity-50"
        )}
        htmlFor={fieldId}
        id={`${fieldId}-label`}
        onClick={() => editor?.commands.focus()}
      >
        {label}
      </label>
      <div
        className={cn(
          "border-input dark:bg-input/30 overflow-hidden rounded-md border bg-transparent shadow-xs transition-[color,box-shadow]",
          "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
          isInvalid &&
            "border-destructive ring-destructive/20 dark:ring-destructive/40",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <RichTextEditor
          className="flex flex-col rounded-none! border-0! bg-transparent!"
          editable={!disabled}
          editor={editor}
          variant="compact"
        >
          <Toolbar disabled={disabled} />
          <div className="max-h-60 min-h-0 overflow-y-auto">
            <RichTextEditor.Content className="[&_.ProseMirror]:min-h-24! [&_.ProseMirror]:px-3! [&_.ProseMirror]:py-2! [&_.ProseMirror]:text-base md:[&_.ProseMirror]:text-sm" />
          </div>
        </RichTextEditor>
      </div>
      {(description || error || maxLength) && (
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {description && (
              <p
                className="text-muted-foreground text-sm"
                id={`${fieldId}-description`}
              >
                {description}
              </p>
            )}
            {error && (
              <p
                className="text-destructive text-sm"
                id={`${fieldId}-error`}
                role="alert"
              >
                {error}
              </p>
            )}
          </div>
          {maxLength && (
            <Counter count={count} id={`${fieldId}-count`} max={maxLength} />
          )}
        </div>
      )}
    </div>
  );
};

// Tiptap's useEditor reads Math.random(), which Next.js `cacheComponents`
// rejects during prerender unless the component sits under a Suspense boundary.
export const RichTextField = (props: RichTextFieldProps) => (
  <Suspense fallback={null}>
    <RichTextFieldInner {...props} />
  </Suspense>
);

export type { RichTextFieldProps } from "./types";
