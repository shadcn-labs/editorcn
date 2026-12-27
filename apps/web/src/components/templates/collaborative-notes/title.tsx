"use client";

import { useMutation, useStorage } from "@liveblocks/react/suspense";
import type { Ref } from "react";

interface TitleProps {
  onExit: () => void;
  placeholder: string;
  ref?: Ref<HTMLTextAreaElement>;
}

export const useNoteTitle = () =>
  useStorage((root) => (typeof root.title === "string" ? root.title : ""));

export const Title = ({ onExit, placeholder, ref }: TitleProps) => {
  const title = useNoteTitle();
  const setTitle = useMutation(
    ({ storage }, value: string) => storage.set("title", value),
    []
  );

  return (
    <textarea
      ref={ref}
      aria-label="Title"
      className="field-sizing-content w-full resize-none overflow-hidden bg-transparent pl-8 text-3xl leading-tight font-semibold tracking-tight text-balance outline-none placeholder:text-muted-foreground/50 sm:text-4xl"
      onChange={(event) => setTitle(event.target.value.replaceAll("\n", " "))}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) {
          return;
        }
        const { selectionStart } = event.currentTarget;
        if (
          event.key === "Enter" ||
          (event.key === "ArrowDown" && selectionStart === title.length)
        ) {
          event.preventDefault();
          onExit();
        }
      }}
      placeholder={placeholder}
      rows={1}
      value={title}
    />
  );
};
