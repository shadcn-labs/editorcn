import { EditorContent } from "@tiptap/react";

import { useRichTextEditorContext } from "./core/context";
import type { RichTextEditorContentProps } from "./core/types";
import { LinkMenu } from "./link/link-menu";
import { cn } from "./ui/utils";

export const Content = ({
  children,
  className,
}: RichTextEditorContentProps) => {
  const { editor, preset, variant } = useRichTextEditorContext();

  return (
    <div className="relative">
      <EditorContent
        editor={editor}
        className={cn(
          "rte-content editorcn-content ec-rte-content",
          variant === "default" && "ec-rte-content-variant-default",
          className
        )}
        data-preset={preset}
        spellCheck={false}
      />
      {children}
      <LinkMenu />
    </div>
  );
};
