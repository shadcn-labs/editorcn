"use client";

import type { Ref } from "react";

interface TitleProps {
  onChange: (value: string) => void;
  onEnter: (start: number, end: number) => void;
  onExit: () => void;
  placeholder: string;
  ref?: Ref<HTMLTextAreaElement>;
  value: string;
}

export const Title = ({
  onChange,
  onEnter,
  onExit,
  placeholder,
  ref,
  value,
}: TitleProps) => (
  <textarea
    ref={ref}
    aria-label="Title"
    className="placeholder:text-muted-foreground/50 field-sizing-content w-full resize-none overflow-hidden bg-transparent pl-8 text-3xl leading-tight font-semibold tracking-tight text-balance outline-none sm:text-4xl"
    onChange={(event) => onChange(event.target.value.replaceAll("\n", " "))}
    onKeyDown={(event) => {
      if (event.nativeEvent.isComposing) {
        return;
      }
      const { selectionEnd, selectionStart } = event.currentTarget;
      if (event.key === "Enter") {
        event.preventDefault();
        onEnter(selectionStart, selectionEnd);
        return;
      }
      if (event.key === "ArrowDown" && selectionStart === value.length) {
        event.preventDefault();
        onExit();
      }
    }}
    placeholder={placeholder}
    rows={1}
    value={value}
  />
);
