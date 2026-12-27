import type { PresetSlots } from "../types.ts";

export const extensions = {
  "ec-ext-btn":
    "h-8 gap-1.5 rounded-md border border-transparent bg-transparent text-[0.8125rem] font-medium text-inherit [transition:background-color_150ms_ease-out,color_150ms_ease-out,border-color_150ms_ease-out,scale_100ms_ease-out] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:scale-96 disabled:opacity-50 [&>svg]:size-4",
  "ec-ext-btn-active": "bg-accent text-accent-foreground",
  "ec-ext-btn-danger":
    "text-destructive hover:bg-destructive/10 hover:text-destructive",
  "ec-ext-btn-default": "px-2.5",
  "ec-ext-btn-icon": "w-8 px-0",
  "ec-ext-btn-icon-sm": "w-7 px-0",
  "ec-ext-callout-check": "ml-auto",
  "ec-ext-callout-emoji": "text-[1.125rem] leading-none",
  "ec-ext-callout-menu-item": "[&>svg:first-child]:text-(--ext-callout-accent)",
  "ec-ext-callout-trigger":
    "size-7 text-(--ext-callout-accent) hover:bg-[color-mix(in_oklab,var(--ext-callout-accent)_15%,transparent)] hover:text-(--ext-callout-accent) [&>svg]:size-4.5",
  "ec-ext-callout-trigger-static":
    "size-7 text-(--ext-callout-accent) [&>svg]:size-4.5",
  "ec-ext-code-block-actions": "w-64",
  "ec-ext-code-block-header":
    "gap-0.5 rounded-md bg-[color-mix(in_srgb,var(--muted)_60%,var(--background))] p-0.5 text-muted-foreground opacity-0 [transition:opacity_150ms_ease-out] group-hover/code-block:opacity-100 focus-within:opacity-100 data-active:opacity-100 data-open:opacity-100",
  "ec-ext-code-block-lang":
    "h-6 gap-1 rounded-sm px-2 text-[0.8125rem] font-normal text-muted-foreground [&>svg]:size-3.5",
  "ec-ext-code-block-lang-static":
    "h-6 gap-1 px-2 text-[0.8125rem] font-normal text-muted-foreground",
  "ec-ext-code-block-language-list":
    "max-h-60 min-w-0 animate-none rounded-none bg-transparent p-0 shadow-none ring-0 supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-color:var(--border)_transparent] supports-[not_selector(::-webkit-scrollbar)]:[scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground",
  "ec-ext-code-block-languages":
    "w-60 animate-ext-pop-in rounded-lg bg-popover px-1 pt-0 pb-1 text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] ring-1 ring-border/60",
  "ec-ext-code-block-menu-label":
    "px-2 py-1.5 text-[0.75rem] text-muted-foreground",
  "ec-ext-code-block-search":
    "-mx-1 rounded-t-lg bg-popover p-1 [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
  "ec-ext-code-block-search-input": "h-8 pl-7",
  "ec-ext-code-block-switch":
    "h-4 w-7 rounded-full bg-input [transition:background-color_150ms_ease-out] after:size-3 after:rounded-full after:bg-background after:[transition:translate_150ms_ease-out] data-checked:bg-primary data-checked:after:translate-x-3",
  "ec-ext-code-block-toolbar": "gap-0.5",
  "ec-ext-code-block-trailing": "ml-auto",
  "ec-ext-collaboration-avatar":
    "-ml-1.5 size-7 overflow-hidden rounded-full border-2 text-[0.6875rem] font-semibold text-white ring-2 ring-background [transition:translate_150ms_ease-out] first:ml-0 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid motion-reduce:transition-none",
  "ec-ext-collaboration-avatars": "isolate",
  "ec-ext-collaboration-fallback":
    "min-h-48 animate-pulse rounded-lg bg-muted/60 motion-reduce:animate-none",
  "ec-ext-collaboration-overflow":
    "border-border bg-muted text-muted-foreground",
  "ec-ext-dropdown-content":
    "min-w-40 animate-ext-pop-in p-1 rounded-lg bg-popover text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] ring-1 ring-border/60",
  "ec-ext-dropdown-item":
    "w-full gap-2 rounded-sm border-none bg-transparent px-2 py-1.5 text-left text-[0.8125rem] text-popover-foreground [transition:background-color_100ms_ease-out,color_100ms_ease-out,scale_100ms_ease-out] hover:text-foreground focus-visible:text-foreground active:scale-98 disabled:opacity-50 [&>svg]:size-4",
  "ec-ext-dropdown-item-danger":
    "text-destructive hover:bg-destructive/10 hover:text-destructive focus-visible:bg-destructive/10 focus-visible:text-destructive",
  "ec-ext-dropdown-pill":
    "rounded-sm bg-primary/6 opacity-0 [transition:top_220ms_cubic-bezier(0.22,1,0.36,1),left_220ms_cubic-bezier(0.22,1,0.36,1),width_220ms_cubic-bezier(0.22,1,0.36,1),height_220ms_cubic-bezier(0.22,1,0.36,1),opacity_150ms_ease-out]",
  "ec-ext-dropdown-pill-visible": "opacity-100",
  "ec-ext-dropdown-separator": "my-1 h-px bg-border",
  "ec-ext-embed": "my-4",
  "ec-ext-embed-actions":
    "gap-1 rounded-xl border border-border/60 bg-popover p-1 text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)]",
  "ec-ext-embed-error": "m-0 text-[0.75rem] text-destructive",
  "ec-ext-embed-form": "gap-2.5",
  "ec-ext-embed-frame":
    "rounded-[14px] border border-border/60 bg-muted/50 p-[3px] dark:bg-white/[0.04]",
  "ec-ext-embed-frame-selected":
    "[&>.ext-embed-panel]:ring-2 [&>.ext-embed-panel]:ring-primary/80",
  "ec-ext-embed-hint": "m-0 text-center text-[0.75rem] text-muted-foreground",
  "ec-ext-embed-input": "rounded-lg border-border/60 text-[0.875rem]",
  "ec-ext-embed-kind":
    "h-8 gap-1.5 rounded-md border border-transparent px-1.5 text-[0.8125rem] font-medium text-muted-foreground [transition:color_150ms_ease-out,background-color_150ms_ease-out] hover:bg-transparent hover:text-foreground active:scale-100 data-[state=on]:border-border/60 data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:data-[state=on]:bg-accent dark:data-[state=on]:shadow-none [&>svg]:size-3.5",
  "ec-ext-embed-kinds":
    "h-9 gap-0.5 rounded-lg bg-muted p-0.5 dark:bg-background",
  "ec-ext-embed-panel":
    "rounded-[10px] border border-border/60 bg-card shadow-xs [transition:box-shadow_150ms_ease-out] dark:bg-background/60 dark:shadow-none",
  "ec-ext-embed-placeholder": "my-2 w-full",
  "ec-ext-embed-popover":
    "w-md max-w-[min(calc(100vw-2rem),28rem)] rounded-xl p-3 ring-0 border border-border/60",
  "ec-ext-embed-resize": "w-4",
  "ec-ext-embed-resize-bar":
    "h-12 max-h-[60%] w-1 rounded-full bg-foreground/30 opacity-0 [transition:opacity_150ms_ease-out] group-hover/embed:opacity-100",
  "ec-ext-embed-resize-bar-visible": "opacity-100",
  "ec-ext-embed-submit":
    "h-8 w-full rounded-lg border-transparent bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary)_85%,black)] hover:text-primary-foreground",
  "ec-ext-embed-tile":
    "size-10 rounded-[10px] border-2 border-background bg-muted text-muted-foreground shadow-[0_1px_3px_rgb(0_0_0/0.14)] [&>svg]:size-[18px]",
  "ec-ext-embed-trigger":
    "rounded-[14px] border border-border/60 bg-muted/50 p-[3px] [transition:background-color_150ms_ease-out,box-shadow_150ms_ease-out] hover:bg-muted focus-visible:shadow-[0_0_0_2px_var(--ring)] dark:bg-white/[0.04]",
  "ec-ext-embed-trigger-description": "text-[0.75rem] text-muted-foreground",
  "ec-ext-embed-trigger-panel":
    "gap-3 rounded-[10px] border border-border/60 bg-card p-3 shadow-xs dark:bg-background/60 dark:shadow-none",
  "ec-ext-embed-trigger-selected":
    "[&>.ext-embed-trigger-panel]:ring-2 [&>.ext-embed-trigger-panel]:ring-primary/80",
  "ec-ext-embed-trigger-text": "gap-0.5",
  "ec-ext-embed-trigger-title":
    "truncate text-[0.875rem] font-medium text-foreground",
  "ec-ext-emoji-categories": "px-2 pb-1.5",
  "ec-ext-emoji-empty":
    "py-12 text-center text-[0.8125rem] text-muted-foreground",
  "ec-ext-emoji-footer": "h-12 gap-2.5 border-t border-border/60 px-2",
  "ec-ext-emoji-glyph": "size-6 text-[1.125rem] leading-none",
  "ec-ext-emoji-input":
    "h-8 w-full rounded-lg border border-border bg-background pr-2.5 pl-8 text-[0.8125rem] text-foreground [transition:border-color_150ms_ease-out,box-shadow_150ms_ease-out] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_30%,transparent)]",
  "ec-ext-emoji-item": "gap-2.5",
  "ec-ext-emoji-list": "max-h-72 w-72",
  "ec-ext-emoji-name": "min-w-0",
  "ec-ext-emoji-option":
    "size-9 rounded-md text-[1.25rem] leading-none [transition:background-color_150ms_ease-out] hover:bg-muted focus-visible:bg-muted focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_50%,transparent)] motion-reduce:transition-none",
  "ec-ext-emoji-picker": "min-h-0 w-80 text-popover-foreground",
  "ec-ext-emoji-popover": "p-0",
  "ec-ext-emoji-preview": "min-w-0 leading-tight",
  "ec-ext-emoji-preview-active": "text-foreground",
  "ec-ext-emoji-preview-glyph": "w-8 text-center text-[1.5rem] leading-none",
  "ec-ext-emoji-preview-idle": "text-muted-foreground",
  "ec-ext-emoji-preview-name": "text-[0.8125rem]",
  "ec-ext-emoji-preview-shortcode":
    "font-mono text-[0.6875rem] text-muted-foreground",
  "ec-ext-emoji-scrollbar":
    "[scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent",
  "ec-ext-emoji-search": "p-2",
  "ec-ext-emoji-search-icon": "size-4 -translate-y-1/2 text-muted-foreground",
  "ec-ext-emoji-section-label":
    "bg-popover px-1 pt-2 pb-1 text-[0.75rem] font-medium text-muted-foreground",
  "ec-ext-emoji-shortcode":
    "max-w-28 font-mono text-[0.6875rem] text-muted-foreground",
  "ec-ext-emoji-swatch":
    "size-5 rounded-full border border-border/60 [transition:transform_150ms_ease-out] active:scale-[0.96] aria-pressed:shadow-[0_0_0_2px_var(--popover),0_0_0_4px_var(--ring)] focus-visible:shadow-[0_0_0_2px_var(--popover),0_0_0_4px_color-mix(in_srgb,var(--ring)_50%,transparent)] motion-reduce:transition-none",
  "ec-ext-emoji-tab":
    "size-7 rounded-md text-muted-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out] hover:bg-muted hover:text-foreground focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_50%,transparent)] aria-selected:bg-muted aria-selected:text-foreground motion-reduce:transition-none [&_svg]:size-4",
  "ec-ext-emoji-tone-btn":
    "size-7 rounded-md [transition:background-color_150ms_ease-out] hover:bg-muted focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_50%,transparent)] motion-reduce:transition-none",
  "ec-ext-emoji-tone-label":
    "min-w-0 pl-1 text-[0.8125rem] text-muted-foreground",
  "ec-ext-emoji-tone-swatch": "size-4 rounded-full border border-border/60",
  "ec-ext-emoji-tones": "gap-2 pr-1.5",
  "ec-ext-emoji-viewport": "h-64 min-h-24 border-t border-border/60 px-2 pb-2",
  "ec-ext-image-actions":
    "mt-0 gap-1 rounded-lg bg-popover p-1 text-popover-foreground opacity-100 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] ring-1 ring-border/60",
  "ec-ext-image-embed": "gap-2",
  "ec-ext-image-embed-submit":
    "w-full border-transparent bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary)_85%,black)] hover:text-primary-foreground",
  "ec-ext-image-error": "m-0 text-[0.75rem] text-destructive",
  "ec-ext-image-hint": "m-0 text-center text-[0.75rem] text-muted-foreground",
  "ec-ext-image-placeholder": "w-full",
  "ec-ext-image-placeholder-popover":
    "w-md max-w-[min(calc(100vw-2rem),28rem)] p-3",
  "ec-ext-image-placeholder-trigger":
    "w-full gap-3 rounded-md border-none bg-accent p-3 text-left text-[0.875rem] text-accent-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out,box-shadow_150ms_ease-out] hover:bg-secondary hover:text-secondary-foreground focus-visible:shadow-[0_0_0_2px_var(--ring)] [&>svg]:size-6",
  "ec-ext-image-placeholder-trigger-selected": "shadow-[0_0_0_2px_var(--ring)]",
  "ec-ext-image-resize": "w-4",
  "ec-ext-image-resize-bar":
    "h-16 w-1 rounded-full bg-foreground/30 opacity-0 [transition:opacity_150ms_ease-out] group-hover/image:opacity-100 group-[.ext-image-view--resizing]/image:opacity-100",
  "ec-ext-image-upload-label":
    "h-28 w-full text-center [&>svg]:mx-auto [&>svg]:mb-2 [&>svg]:size-6",
  "ec-ext-image-upload-zone":
    "my-2 rounded-md border border-dashed border-border text-[0.875rem] [transition:border-color_150ms_ease-out,background-color_150ms_ease-out] hover:bg-secondary",
  "ec-ext-image-upload-zone-dragging": "border-primary bg-secondary",
  "ec-ext-image-upload-zone-reject": "border-destructive bg-destructive/10",
  "ec-ext-input":
    "h-8 w-full rounded-md border border-border bg-background px-2.5 text-[0.8125rem] text-foreground [transition:border-color_150ms_ease-out,box-shadow_150ms_ease-out] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_30%,transparent)]",
  "ec-ext-mention-avatar":
    "size-8 rounded-full bg-muted text-[0.75rem] font-semibold text-muted-foreground",
  "ec-ext-mention-description": "text-[0.75rem] text-muted-foreground",
  "ec-ext-mention-empty": "px-2 py-1.5 text-[0.8125rem] text-muted-foreground",
  "ec-ext-mention-heading":
    "px-2 pt-1.5 pb-1 text-[0.75rem] font-medium text-muted-foreground",
  "ec-ext-mention-label": "text-[0.875rem] font-medium text-popover-foreground",
  "ec-ext-mention-list": "max-h-72 max-w-88 min-w-64",
  "ec-ext-mention-text": "min-w-0 leading-tight",
  "ec-ext-mermaid": "my-3",
  "ec-ext-mermaid-actions":
    "gap-0.5 rounded-lg border border-border/60 bg-background p-0.5 opacity-0 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] [transition:opacity_150ms_ease-out] group-hover/mermaid:opacity-100 focus-within:opacity-100 motion-reduce:transition-none [@media(hover:none)_and_(pointer:coarse)]:opacity-100 [@media(hover:none)_and_(pointer:coarse)]:shadow-none",
  "ec-ext-mermaid-box":
    "@container/mermaid-card rounded-xl border border-border/60 bg-card [transition:box-shadow_150ms_ease-out]",
  "ec-ext-mermaid-box-selected":
    "border-ring ring-[3px] ring-ring/30 ring-inset",
  "ec-ext-mermaid-cancel":
    "h-7 rounded-lg border border-border bg-background px-2.5 text-xs font-medium hover:bg-muted [@media(hover:none)_and_(pointer:coarse)]:h-9 [@media(hover:none)_and_(pointer:coarse)]:px-3.5 [@media(hover:none)_and_(pointer:coarse)]:text-sm",
  "ec-ext-mermaid-card-preview":
    "min-h-32 px-3 py-5 @md/mermaid-card:min-h-40 @md/mermaid-card:px-6 @md/mermaid-card:py-8 [@media(hover:none)_and_(pointer:coarse)]:pt-14",
  "ec-ext-mermaid-delete": "hover:bg-destructive/10 hover:text-destructive",
  "ec-ext-mermaid-dialog-actions": "ml-auto gap-1.5",
  "ec-ext-mermaid-dialog-icon-btn":
    "size-8 [@media(hover:none)_and_(pointer:coarse)]:size-10",
  "ec-ext-mermaid-dialog-preview": "min-h-40 @xl/mermaid:min-h-64",
  "ec-ext-mermaid-empty":
    "min-h-32 p-6 text-center text-xs text-muted-foreground",
  "ec-ext-mermaid-error": "px-4 pt-3 font-mono text-xs text-destructive",
  "ec-ext-mermaid-fallback": "m-0 bg-transparent p-4 font-mono text-xs",
  "ec-ext-mermaid-footer": "gap-2 py-1.5 pr-1 pl-2.5",
  "ec-ext-mermaid-frame":
    "@container/mermaid rounded-xl border border-border/60 bg-muted/50 p-1",
  "ec-ext-mermaid-group": "gap-1",
  "ec-ext-mermaid-header": "gap-2 py-1 pr-1 pl-2.5",
  "ec-ext-mermaid-icon-btn":
    "size-7 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground [&>svg]:size-3.5 [@media(hover:none)_and_(pointer:coarse)]:size-9 [@media(hover:none)_and_(pointer:coarse)]:[&>svg]:size-4",
  "ec-ext-mermaid-kbd":
    "rounded-md border border-border/60 bg-background px-1.5 py-px font-sans text-[0.6875rem] text-muted-foreground",
  "ec-ext-mermaid-layout":
    "m-0 h-8 min-w-0 gap-0.5 rounded-lg border border-border/60 bg-background p-0.5 [@media(hover:none)_and_(pointer:coarse)]:h-10",
  "ec-ext-mermaid-layout-option":
    "h-7 gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground [&>svg]:size-3.5 [@media(hover:none)_and_(pointer:coarse)]:h-9 [@media(hover:none)_and_(pointer:coarse)]:px-2.5 [@media(hover:none)_and_(pointer:coarse)]:[&>svg]:size-4",
  "ec-ext-mermaid-layout-option-active":
    "bg-muted text-foreground hover:bg-muted",
  "ec-ext-mermaid-message": "px-4 pt-3 font-mono text-xs",
  "ec-ext-mermaid-message-error": "text-destructive",
  "ec-ext-mermaid-message-idle": "text-muted-foreground",
  "ec-ext-mermaid-panel":
    "@xl/mermaid:min-h-64 rounded-lg border border-border/60 bg-card dark:bg-background/60",
  "ec-ext-mermaid-panel-split": "@xl/mermaid:grid-cols-2",
  "ec-ext-mermaid-save":
    "h-7 rounded-lg border-transparent bg-primary px-2.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground disabled:opacity-50 [@media(hover:none)_and_(pointer:coarse)]:h-9 [@media(hover:none)_and_(pointer:coarse)]:px-3.5 [@media(hover:none)_and_(pointer:coarse)]:text-sm",
  "ec-ext-mermaid-shortcuts": "gap-3 text-xs text-muted-foreground",
  "ec-ext-mermaid-source":
    "max-h-112 min-h-40 w-full [field-sizing:content] border-0 bg-transparent p-4 font-mono text-[0.8125rem] @xl/mermaid:min-h-64 [@media(hover:none)_and_(pointer:coarse)]:text-base leading-relaxed text-foreground placeholder:text-muted-foreground/50 [.ProseMirror-hideselection_&]:selection:text-foreground",
  "ec-ext-mermaid-source-split":
    "border-b border-border/60 @xl/mermaid:border-r @xl/mermaid:border-b-0",
  "ec-ext-mermaid-svg": "p-4 [&_svg]:h-auto [&_svg]:max-w-full",
  "ec-ext-mermaid-svg-error": "opacity-50",
  "ec-ext-mermaid-title": "min-w-0 gap-2",
  "ec-ext-mermaid-title-icon": "size-3.5 text-muted-foreground",
  "ec-ext-mermaid-title-meta": "text-xs text-muted-foreground tabular-nums",
  "ec-ext-mermaid-title-text": "text-sm font-medium text-foreground",
  "ec-ext-mermaid-toolbar-separator": "mx-0.5 h-4 w-px bg-border",
  "ec-ext-popover-content":
    "animate-ext-pop-in p-2.5 rounded-lg bg-popover text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] ring-1 ring-border/60",
  "ec-ext-separator": "bg-border",
  "ec-ext-separator-horizontal": "my-1 h-px",
  "ec-ext-separator-vertical": "mx-1 h-4 w-px",
  "ec-ext-table-add":
    "h-auto min-w-0 animate-ext-table-pop-in rounded-sm border-border bg-popover p-0 text-muted-foreground hover:bg-accent hover:text-accent-foreground active:scale-100 [&>svg]:size-3.5",
  "ec-ext-table-add-dot":
    "size-5 min-w-0 animate-ext-table-pop-in rounded-full border-border bg-popover p-0 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)] before:rounded-full hover:bg-accent hover:text-foreground [&>svg]:size-3",
  "ec-ext-table-grid": "min-w-52 gap-1",
  "ec-ext-table-grid-cell":
    "size-4 rounded-[2px] border border-border [transition:background-color_100ms_ease-out,border-color_100ms_ease-out]",
  "ec-ext-table-grid-cell-selected": "border-primary bg-primary",
  "ec-ext-table-grid-picker": "min-w-44 gap-1",
  "ec-ext-table-grid-popover": "gap-1.5",
  "ec-ext-table-grid-result":
    "rounded-sm bg-muted px-2 py-1 text-center text-[0.75rem] font-medium text-muted-foreground",
  "ec-ext-table-grid-row": "gap-1",
  "ec-ext-table-grip":
    "h-auto min-w-0 animate-ext-table-pop-in rounded-sm border-border bg-popover p-0 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-accent hover:text-foreground active:scale-100 data-[state=open]:border-primary data-[state=open]:bg-primary data-[state=open]:text-primary-foreground [&>svg]:size-3",
  "ec-ext-table-overlay": "size-0",
  "ec-ext-table-toolbar-label":
    "px-2 pt-1 pb-1.5 text-[0.75rem] font-medium text-muted-foreground",
  "ec-ext-table-toolbar-popover": "gap-1.5",
  "ec-ext-table-toolbar-popover-insert": "p-2",
  "ec-ext-table-toolbar-popover-table": "p-1",
  "ec-ext-tabs-content": "pt-2",
  "ec-ext-tabs-list": "w-fit gap-0.5 rounded-sm bg-muted p-1",
  "ec-ext-tabs-trigger":
    "gap-1.5 rounded-[calc(var(--radius)-6px)] border-none bg-transparent px-2.5 py-1 text-[0.8125rem] text-muted-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out] hover:text-foreground focus-visible:text-foreground [&>svg]:size-4",
  "ec-ext-tabs-trigger-active":
    "bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
  "ec-ext-tooltip":
    "w-fit max-w-xs gap-1.5 rounded-md bg-foreground px-2 py-1 text-xs text-background [transition:left_150ms_ease-out,top_150ms_ease-out] data-[instant]:transition-none data-[state=closed]:animate-ext-tooltip-out data-[state=open]:animate-ext-tooltip-in",
  "ec-ext-tooltip-arrow":
    "size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-foreground",
} satisfies PresetSlots;
