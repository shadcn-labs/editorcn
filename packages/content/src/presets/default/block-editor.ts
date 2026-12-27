import type { PresetSlots } from "../types.ts";

export const blockEditor = {
  "ec-block-editor": "w-full",
  "ec-block-editor-add-block":
    "size-[1.125rem] rounded-sm border-none bg-transparent p-0 text-inherit [transition:background-color_100ms_ease-out,color_100ms_ease-out,transform_100ms_ease-out] hover:bg-accent hover:text-accent-foreground active:[transform:scale(0.9)] [&_svg]:size-3.5",
  "ec-block-editor-bottom-bar":
    "border-t border-border bg-background [timeline-scope:--block-editor-bottom-bar] before:w-6 before:bg-[linear-gradient(to_right,var(--background),transparent)] before:opacity-0 after:w-6 after:bg-[linear-gradient(to_left,var(--background),transparent)] supports-[animation-timeline:scroll()]:before:animate-block-editor-fade-in supports-[animation-timeline:scroll()]:before:[animation-range:0_2rem] supports-[animation-timeline:scroll()]:before:[animation-timeline:--block-editor-bottom-bar] supports-[animation-timeline:scroll()]:after:opacity-0 supports-[animation-timeline:scroll()]:after:animate-block-editor-fade-out supports-[animation-timeline:scroll()]:after:[animation-range:calc(100%-2rem)_100%] supports-[animation-timeline:scroll()]:after:[animation-timeline:--block-editor-bottom-bar] [&_.block-editor-bubble-dropdown]:m-0 [&_.block-editor-bubble-dropdown]:mb-1 [&_.block-editor-bubble-dropdown]:max-h-[50vh]",
  "ec-block-editor-bottom-bar-scroll":
    "h-12 gap-1 [scroll-timeline:--block-editor-bottom-bar_x] [scrollbar-width:none]",
  "ec-block-editor-bubble-btn":
    "h-7 gap-1 rounded-sm border-none bg-transparent px-1.5 text-[0.8125rem] text-popover-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out,transform_100ms_ease-out] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:[transform:scale(0.96)] [&>svg]:size-4",
  "ec-block-editor-bubble-btn-active": "bg-accent text-primary",
  "ec-block-editor-bubble-btn-text": "max-w-20",
  "ec-block-editor-bubble-dropdown":
    "mt-1 min-w-[150px] animate-block-editor-bubble-pop-in rounded-lg border border-border bg-popover p-1 shadow-[0_8px_24px_rgba(0,0,0,0.15)]",
  "ec-block-editor-bubble-dropdown-align": "min-w-[130px]",
  "ec-block-editor-bubble-dropdown-color":
    "min-w-auto p-2 [&_.block-editor-bubble-dropdown-divider]:mx-0 [&_.block-editor-bubble-dropdown-divider]:mt-2 [&_.block-editor-bubble-dropdown-divider]:mb-1.5",
  "ec-block-editor-bubble-dropdown-divider": "my-1 h-px bg-border",
  "ec-block-editor-bubble-dropdown-icon":
    "size-4 text-muted-foreground [&_svg]:size-full",
  "ec-block-editor-bubble-dropdown-item":
    "w-full gap-2 rounded-sm border-none bg-transparent px-2 py-1.5 text-left text-[0.8125rem] text-muted-foreground [transition:background-color_100ms_ease-out,color_100ms_ease-out,transform_100ms_ease-out] hover:text-foreground focus-visible:text-foreground active:[transform:scale(0.98)]",
  "ec-block-editor-bubble-dropdown-item-active":
    "bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-primary [&_.block-editor-bubble-dropdown-icon]:text-primary",
  "ec-block-editor-bubble-dropdown-item-danger":
    "text-[color:var(--destructive,#ef4444)] hover:bg-[color-mix(in_srgb,var(--destructive,#ef4444)_10%,transparent)] hover:text-[color:var(--destructive,#ef4444)] focus-visible:hover:text-[color:var(--destructive,#ef4444)]",
  "ec-block-editor-bubble-dropdown-language":
    "max-h-80 min-w-40 [scrollbar-width:thin]",
  "ec-block-editor-bubble-dropdown-pill":
    "rounded-sm bg-[color-mix(in_srgb,var(--primary)_6%,transparent)] opacity-0 [transition:top_220ms_cubic-bezier(0.22,1,0.36,1),left_220ms_cubic-bezier(0.22,1,0.36,1),width_220ms_cubic-bezier(0.22,1,0.36,1),height_220ms_cubic-bezier(0.22,1,0.36,1),opacity_150ms_ease-out]",
  "ec-block-editor-bubble-dropdown-pill-visible": "opacity-100",
  "ec-block-editor-bubble-group": "gap-px",
  "ec-block-editor-bubble-menu":
    "h-9 animate-block-editor-bubble-pop-in rounded-lg border border-border bg-popover px-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)]",
  "ec-block-editor-bubble-separator": "mx-0.5 h-5 w-px bg-border",
  "ec-block-editor-color-check":
    "size-3 text-(--swatch-check) [&_svg]:size-full",
  "ec-block-editor-color-glyph": "text-[0.625rem] leading-none font-bold",
  "ec-block-editor-color-grid": "grid-cols-[repeat(5,1.5rem)] gap-1.5",
  "ec-block-editor-color-icon": "size-4 [&_svg]:size-full",
  "ec-block-editor-color-label":
    "px-0.5 text-xs leading-none font-bold text-muted-foreground",
  "ec-block-editor-color-recent": "gap-1.5",
  "ec-block-editor-color-section": "gap-2",
  "ec-block-editor-color-swatch":
    "size-6 rounded-[999px] border border-transparent p-0 [transition:transform_120ms_cubic-bezier(0.34,1.56,0.64,1),all_100ms_ease-out] hover:[transform:scale(1.1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid active:[transform:scale(0.96)]",
  "ec-block-editor-color-swatch-highlight":
    "border-transparent bg-(--swatch-color) text-(--swatch-check)",
  "ec-block-editor-color-swatch-highlight-active":
    "shadow-[0_0_0_2px_color-mix(in_srgb,var(--swatch-color)_55%,var(--popover-foreground))]",
  "ec-block-editor-color-swatch-text":
    "border-(--swatch-color) bg-transparent text-(--swatch-color)",
  "ec-block-editor-color-swatch-text-active":
    "border-(--swatch-color) bg-(--swatch-color) text-(--swatch-check)",
  "ec-block-editor-content": "w-full",
  "ec-block-editor-drag-handle":
    "h-6 gap-[0.12rem] rounded-sm bg-transparent text-muted-foreground opacity-0 [transition:background-color_150ms_ease-out,color_150ms_ease-out,opacity_150ms_ease-out,transform_100ms_ease-out,top_150ms_ease-out,left_150ms_ease-out] in-[.block-editor-content:hover]:opacity-100 hover:opacity-100 active:[transform:scale(0.9)] [&_.block-editor-drag-handle-icon]:size-[1.125rem] [&_.block-editor-drag-handle-icon_svg]:size-3.5",
  "ec-block-editor-link-actions": "justify-end gap-1",
  "ec-block-editor-link-checkbox": "size-3.5 accent-primary",
  "ec-block-editor-link-error":
    "text-xs text-[color:var(--destructive,#ef4444)]",
  "ec-block-editor-link-field": "gap-1",
  "ec-block-editor-link-form": "w-72 max-w-[calc(100vw-1rem)] gap-2.5 p-2",
  "ec-block-editor-link-input":
    "h-8 w-full rounded-sm border border-border bg-transparent px-2 text-[0.8125rem] [font-family:inherit] text-popover-foreground [transition:border-color_150ms_ease-out,box-shadow_150ms_ease-out] placeholder:text-muted-foreground focus:border-ring focus:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_20%,transparent)]",
  "ec-block-editor-link-label": "text-xs font-medium text-muted-foreground",
  "ec-block-editor-link-menu":
    "animate-block-editor-bubble-pop-in rounded-lg border border-border bg-popover text-popover-foreground shadow-[0_4px_16px_rgba(0,0,0,0.12)]",
  "ec-block-editor-link-menu-form": "shadow-[0_8px_24px_rgba(0,0,0,0.15)]",
  "ec-block-editor-link-new-tab": "gap-2 text-xs text-muted-foreground",
  "ec-block-editor-link-preview":
    "h-9 max-w-[min(28rem,calc(100vw-1rem))] gap-px px-1",
  "ec-block-editor-link-preview-url":
    "min-w-0 px-1.5 text-[0.8125rem] text-muted-foreground",
  "ec-block-editor-link-remove":
    "mr-auto text-[color:var(--destructive,#ef4444)] hover:bg-[color-mix(in_srgb,var(--destructive,#ef4444)_10%,transparent)] hover:text-[color:var(--destructive,#ef4444)]",
  "ec-block-editor-link-save":
    "h-7 rounded-sm border-none bg-primary px-3 text-[0.8125rem] font-medium text-primary-foreground [transition:opacity_150ms_ease-out,transform_100ms_ease-out] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:[transform:scale(0.96)]",
  "ec-block-editor-slash-menu":
    "w-64 max-w-[calc(100vw-1rem)] animate-block-editor-slide-in rounded-xl border border-border/60 bg-popover text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] motion-reduce:animate-none",
  "ec-block-editor-slash-menu-empty":
    "px-2 py-6 text-center text-sm text-muted-foreground",
  "ec-block-editor-slash-menu-group": "not-first:mt-1",
  "ec-block-editor-slash-menu-group-label":
    "px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground",
  "ec-block-editor-slash-menu-item":
    "h-8 w-full gap-2.5 rounded-md border-none bg-transparent px-2 text-left text-sm text-popover-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out] focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none",
  "ec-block-editor-slash-menu-item-icon":
    "size-4 text-muted-foreground [transition:color_150ms_ease-out] [&_svg]:size-full",
  "ec-block-editor-slash-menu-item-selected":
    "bg-accent text-accent-foreground [&_.block-editor-slash-menu-item-icon]:text-foreground",
  "ec-block-editor-slash-menu-list": "max-h-80 p-1 [scrollbar-width:thin]",
  "ec-block-editor-slash-menu-search":
    "h-10 gap-2 border-b border-border/60 bg-popover px-3 text-muted-foreground [&_svg]:size-4",
  "ec-block-editor-slash-menu-search-input":
    "h-full w-full min-w-0 border-none bg-transparent text-sm [font-family:inherit] text-popover-foreground placeholder:text-muted-foreground",
} satisfies PresetSlots;
