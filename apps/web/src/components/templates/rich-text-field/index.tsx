"use client";

import { RichTextEditor } from "@editorcn/editor";
import { CharacterCount } from "@tiptap/extension-character-count";
import { Placeholder } from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import { Suspense, useEffect, useId, useState } from "react";

import { cn } from "@/lib/utils";

import { Toolbar } from "./toolbar";
import type { RichTextFieldProps } from "./types";
import { FIELD_EXTENSIONS, isSameContent } from "./utils";

import "@editorcn/editor/style.css";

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
  const isInvalid = invalid ?? Boolean(error);
  const [count, setCount] = useState(0);

  const describedBy = [
    description && `${fieldId}-description`,
    error && `${fieldId}-error`,
    maxLength && `${fieldId}-count`,
  ]
    .filter(Boolean)
    .join(" ");

  const editor = useEditor({
    content: value ?? defaultValue ?? "",
    extensions: [
      ...FIELD_EXTENSIONS,
      CharacterCount.configure({ limit: maxLength }),
      Placeholder.configure({ placeholder }),
    ],
    immediatelyRender: false,
    onBlur: () => onBlur?.(),
    onCreate: ({ editor: e }) =>
      setCount(e.storage.characterCount.characters()),
    onUpdate: ({ editor: e }) => {
      setCount(e.storage.characterCount.characters());
      onChange?.(structuredClone(e.getJSON()));
    },
    shouldRerenderOnTransaction: false,
  });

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
    if (!isSameContent(value, editor.getJSON())) {
      editor.commands.setContent(value, { emitUpdate: false });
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
            <p
              className={cn(
                "text-muted-foreground ml-auto shrink-0 text-xs tabular-nums",
                count >= maxLength && "text-foreground font-medium"
              )}
              id={`${fieldId}-count`}
            >
              {count} / {maxLength}
            </p>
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
