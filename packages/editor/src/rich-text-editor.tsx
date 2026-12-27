import { useEffect, useMemo, useState } from "react";

import { BubbleMenu } from "./bubble-menu/index";
import { Content } from "./content";
import {
  RichTextEditorControl,
  RichTextEditorTooltip,
} from "./controls/control";
import * as controls from "./controls/controls";
import { LinkControl } from "./controls/link-control";
import { TwitterEmbedControl } from "./controls/twitter-control";
import { YouTubeEmbedControl } from "./controls/youtube-control";
import { RichTextEditorContext } from "./core/context";
import { DEFAULT_LABELS } from "./core/labels";
import type { RichTextEditorProps } from "./core/types";
import { Footer } from "./footer";
import { DEFAULT_ICONS } from "./icons/icons";
import {
  createTooltipHandle,
  TooltipHost,
  TooltipProvider,
} from "./primitives/base/tooltip";
import { ControlsGroup } from "./toolbar/controls-group";
import { Toolbar } from "./toolbar/toolbar";
import { cn } from "./ui/utils";

const RichTextEditorRoot = ({
  editor,
  children,
  className,
  labels,
  icons,
  variant = "default",
  preset = "document",
  editable = true,
}: RichTextEditorProps) => {
  const mergedLabels = useMemo(
    () => ({ ...DEFAULT_LABELS, ...labels }),
    [labels]
  );

  const mergedIcons = useMemo(() => ({ ...DEFAULT_ICONS, ...icons }), [icons]);
  const [tooltip] = useState(createTooltipHandle);

  useEffect(() => {
    if (editor && editor.isEditable !== editable) {
      editor.setEditable(editable);
    }
  }, [editor, editable]);

  return (
    <RichTextEditorContext.Provider
      value={{
        editable,
        editor,
        icons: mergedIcons,
        labels: mergedLabels,
        preset,
        tooltip,
        variant,
      }}
    >
      <div
        className={cn(
          "rte-root relative ec-rte-root [&_.rte-editor-icon]:shrink-0",
          variant === "default" && "ec-rte-root-variant-default",
          variant !== "default" && `rte-root--${variant}`,
          variant === "compact" && "ec-rte-root-variant-compact",
          className
        )}
        data-variant={variant}
      >
        <TooltipProvider>
          <TooltipHost handle={tooltip} side="bottom">
            {children}
          </TooltipHost>
        </TooltipProvider>
      </div>
    </RichTextEditorContext.Provider>
  );
};

export const RichTextEditor = Object.assign(RichTextEditorRoot, {
  AlignCenter: controls.AlignCenterControl,
  AlignJustify: controls.AlignJustifyControl,
  AlignLeft: controls.AlignLeftControl,
  AlignRight: controls.AlignRightControl,
  Blockquote: controls.BlockquoteControl,
  Bold: controls.BoldControl,
  BubbleMenu,
  BulletList: controls.BulletListControl,
  ClearFormatting: controls.ClearFormattingControl,
  Code: controls.CodeControl,
  CodeBlock: controls.CodeBlockControl,
  Content,
  Control: RichTextEditorControl,
  ControlsGroup,
  Footer,
  H1: controls.H1Control,
  H2: controls.H2Control,
  H3: controls.H3Control,
  H4: controls.H4Control,
  H5: controls.H5Control,
  H6: controls.H6Control,
  Highlight: controls.HighlightControl,
  Hr: controls.HrControl,
  Italic: controls.ItalicControl,
  Link: LinkControl,
  OrderedList: controls.OrderedListControl,
  Redo: controls.RedoControl,
  Strikethrough: controls.StrikethroughControl,
  Subscript: controls.SubscriptControl,
  Superscript: controls.SuperscriptControl,
  Toolbar,
  Tooltip: RichTextEditorTooltip,
  TwitterEmbed: TwitterEmbedControl,
  Underline: controls.UnderlineControl,
  Undo: controls.UndoControl,
  Unlink: controls.UnlinkControl,
  YouTubeEmbed: YouTubeEmbedControl,
});
