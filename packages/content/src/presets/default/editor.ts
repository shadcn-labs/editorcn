import type { PresetSlots } from "../types.ts";

export const editor = {
  "ec-rte-bubble-btn":
    "h-8 min-w-8 gap-1 rounded-md border-none bg-transparent px-2 text-[0.8125rem] font-medium text-popover-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out,scale_100ms_ease-out] hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring/50 focus-visible:-outline-offset-2 active:scale-96",
  "ec-rte-bubble-btn-active": "bg-muted text-foreground",
  "ec-rte-bubble-btn-icon": "size-4 [&_svg]:size-full",
  "ec-rte-bubble-color-check": "size-3 text-(--swatch-check) [&_svg]:size-full",
  "ec-rte-bubble-color-glyph": "text-[0.6875rem] leading-none font-semibold",
  "ec-rte-bubble-color-grid": "grid-cols-[repeat(5,1.5rem)] gap-1.5",
  "ec-rte-bubble-color-label":
    "px-0.5 text-[0.75rem] leading-none font-medium text-muted-foreground",
  "ec-rte-bubble-color-recent": "gap-1.5",
  "ec-rte-bubble-color-section": "gap-2",
  "ec-rte-bubble-color-swatch":
    "size-6 rounded-sm border border-transparent p-0 [transition:transform_150ms_ease-out,opacity_150ms_ease-out] hover:opacity-85 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring/50 focus-visible:outline-offset-1 active:[transform:scale(0.96)]",
  "ec-rte-bubble-color-swatch-highlight":
    "border-transparent bg-(--swatch-color) text-(--swatch-check)",
  "ec-rte-bubble-color-swatch-highlight-active":
    "shadow-[0_0_0_2px_color-mix(in_srgb,var(--swatch-color)_55%,var(--popover-foreground))]",
  "ec-rte-bubble-color-swatch-text":
    "border-(--swatch-color) bg-transparent text-(--swatch-color)",
  "ec-rte-bubble-color-swatch-text-active":
    "border-(--swatch-color) bg-(--swatch-color) text-(--swatch-check)",
  "ec-rte-bubble-dropdown":
    "mt-1.5 min-w-40 animate-rte-bubble-pop-in rounded-lg border border-[color-mix(in_srgb,var(--border)_60%,transparent)] bg-popover p-1 text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)]",
  "ec-rte-bubble-dropdown-color":
    "min-w-auto p-2 [&_.rte-bubble-dropdown-divider]:mx-[-0.5rem] [&_.rte-bubble-dropdown-divider]:mt-2.5 [&_.rte-bubble-dropdown-divider]:mb-2",
  "ec-rte-bubble-dropdown-divider":
    "-mx-1 my-1 h-px bg-[color-mix(in_srgb,var(--border)_60%,transparent)]",
  "ec-rte-bubble-dropdown-icon":
    "size-4 text-muted-foreground [&_svg]:size-full",
  "ec-rte-bubble-dropdown-item":
    "h-8 w-full gap-2 rounded-sm border-none bg-transparent px-2 text-left text-[0.8125rem] text-muted-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out] hover:text-foreground focus-visible:text-foreground hover:[&_.rte-bubble-dropdown-icon]:text-foreground",
  "ec-rte-bubble-dropdown-item-active":
    "bg-muted font-medium text-foreground [&_.rte-bubble-dropdown-icon]:text-foreground",
  "ec-rte-bubble-dropdown-language": "max-h-80 min-w-40 [scrollbar-width:thin]",
  "ec-rte-bubble-dropdown-pill":
    "rounded-sm bg-muted opacity-0 [transition:top_180ms_ease-out,left_180ms_ease-out,width_180ms_ease-out,height_180ms_ease-out,opacity_150ms_ease-out]",
  "ec-rte-bubble-dropdown-pill-visible": "opacity-100",
  "ec-rte-bubble-group": "gap-0.5",
  "ec-rte-bubble-menu":
    "h-10 animate-rte-bubble-pop-in rounded-lg border border-[color-mix(in_srgb,var(--border)_60%,transparent)] bg-popover px-1 text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)]",
  "ec-rte-bubble-separator": "mx-0.5 h-4 w-px bg-border",
  "ec-rte-button":
    "rounded-lg border border-transparent text-sm font-medium transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg:not([class*='size-'])]:size-4",
  "ec-rte-button-size-default":
    "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
  "ec-rte-button-size-icon": "size-8",
  "ec-rte-button-size-icon-lg": "size-9",
  "ec-rte-button-size-icon-sm":
    "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
  "ec-rte-button-size-icon-xs":
    "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
  "ec-rte-button-size-lg":
    "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
  "ec-rte-button-size-sm":
    "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
  "ec-rte-button-size-xs":
    "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
  "ec-rte-button-variant-default":
    "bg-primary text-primary-foreground hover:bg-primary/80",
  "ec-rte-button-variant-destructive":
    "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
  "ec-rte-button-variant-ghost":
    "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
  "ec-rte-button-variant-link":
    "text-primary underline-offset-4 hover:underline",
  "ec-rte-button-variant-outline":
    "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
  "ec-rte-button-variant-secondary":
    "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
  "ec-rte-content": "w-full",
  "ec-rte-content-variant-default":
    "rounded-lg bg-[var(--card,var(--background))] shadow-xs dark:bg-background/60 dark:shadow-none",
  "ec-rte-control-button":
    "h-8 min-w-8 rounded-md p-0 transition-[background-color,color,scale] duration-[150ms,150ms,100ms] ease-[ease-out] active:scale-96",
  "ec-rte-controls-group-variant-compact":
    "[.rte-controls-group+&]:before:w-px [.rte-controls-group+&]:before:shrink-0 [.rte-controls-group+&]:before:bg-border [.rte-controls-group+&]:before:content-[''] [.rte-controls-group+&]:data-line-start:before:invisible [.rte-controls-group+&]:before:mx-0.5 [.rte-controls-group+&]:before:h-3.5 [&>button]:border-none [&>button]:bg-transparent [&>button]:transition-[background-color,color] [&>button]:duration-150 [&>button]:ease-[ease-out] [&>button:focus-visible]:outline-2 [&>button:focus-visible]:outline-offset-1 [&>button:focus-visible]:outline-ring/50 [&>button:focus-visible]:outline-solid [&>button]:h-7 [&>button]:min-w-7 [&>button]:rounded-sm [&>button]:text-muted-foreground [&>button:hover]:bg-muted [&>button:hover]:text-foreground [&>button[aria-pressed=true]]:bg-muted [&>button[aria-pressed=true]]:text-foreground [&>button[data-state=on]]:bg-muted [&>button[data-state=on]]:text-foreground",
  "ec-rte-controls-group-variant-default":
    "gap-0.5 [.rte-controls-group+&]:before:w-px [.rte-controls-group+&]:before:shrink-0 [.rte-controls-group+&]:before:bg-border [.rte-controls-group+&]:before:content-[''] [.rte-controls-group+&]:data-line-start:before:invisible [.rte-controls-group+&]:before:mx-1 [.rte-controls-group+&]:before:h-4 [&>button]:border-none [&>button]:bg-transparent [&>button]:transition-[background-color,color] [&>button]:duration-150 [&>button]:ease-[ease-out] [&>button:focus-visible]:outline-2 [&>button:focus-visible]:outline-offset-1 [&>button:focus-visible]:outline-ring/50 [&>button:focus-visible]:outline-solid [&>button]:h-8 [&>button]:min-w-8 [&>button]:rounded-md [&>button]:text-foreground [&>button:disabled]:cursor-not-allowed [&>button:disabled]:opacity-40 [&>button:hover:not(:disabled)]:bg-foreground/5 [&>button:hover:not(:disabled)]:text-foreground [&>button[aria-pressed=true]]:bg-foreground/8 [&>button[aria-pressed=true]]:text-foreground [&>button[data-state=on]]:bg-foreground/8 [&>button[data-state=on]]:text-foreground",
  "ec-rte-controls-group-variant-subtle":
    "[.rte-controls-group+&]:before:w-px [.rte-controls-group+&]:before:shrink-0 [.rte-controls-group+&]:before:bg-border [.rte-controls-group+&]:before:content-[''] [.rte-controls-group+&]:data-line-start:before:invisible [.rte-controls-group+&]:before:mx-1 [.rte-controls-group+&]:before:h-4 [&>button]:border-none [&>button]:bg-transparent [&>button]:transition-[background-color,color] [&>button]:duration-150 [&>button]:ease-[ease-out] [&>button:focus-visible]:outline-2 [&>button:focus-visible]:outline-offset-1 [&>button:focus-visible]:outline-ring/50 [&>button:focus-visible]:outline-solid [&>button]:h-8 [&>button]:min-w-8 [&>button]:rounded-md [&>button]:text-muted-foreground [&>button:hover]:bg-muted [&>button:hover]:text-foreground [&>button[aria-pressed=true]]:bg-muted [&>button[aria-pressed=true]]:text-foreground [&>button[data-state=on]]:bg-muted [&>button[data-state=on]]:text-foreground",
  "ec-rte-dialog-content":
    "w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-5 text-xs/relaxed text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] ring-1 ring-border/60 duration-100 sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
  "ec-rte-dialog-description":
    "text-xs/relaxed text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
  "ec-rte-dialog-footer": "gap-2",
  "ec-rte-dialog-header": "gap-1 text-left",
  "ec-rte-dialog-overlay":
    "bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
  "ec-rte-dialog-title": "text-sm font-medium",
  "ec-rte-embed-loading": "animate-pulse",
  "ec-rte-embed-resize-badge":
    "rounded-sm bg-foreground/85 px-1.5 py-0.5 font-[family-name:var(--font-mono,monospace)] text-[0.75rem] font-medium text-background tabular-nums backdrop-blur-xs",
  "ec-rte-embed-selector":
    "h-10 animate-rte-bubble-pop-in gap-1 rounded-lg border border-[color-mix(in_srgb,var(--border)_60%,transparent)] bg-popover px-1 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] [transform:translateX(-50%)]",
  "ec-rte-embed-selector-btn":
    "h-8 min-w-8 rounded-sm border-none bg-transparent px-2 text-[0.75rem] font-medium text-popover-foreground [transition:background-color_150ms_ease-out,color_150ms_ease-out,scale_100ms_ease-out] hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring/50 focus-visible:-outline-offset-2 active:scale-96",
  "ec-rte-embed-selector-btn-active": "bg-muted text-foreground",
  "ec-rte-embed-selector-btn-danger":
    "hover:bg-destructive/15 hover:text-destructive",
  "ec-rte-embed-selector-btn-preset": "text-[0.75rem] font-medium tabular-nums",
  "ec-rte-embed-selector-btn-save":
    "bg-primary px-2 text-primary-foreground hover:bg-primary/85 hover:text-primary-foreground",
  "ec-rte-embed-selector-divider": "mx-0.5 h-4 w-px bg-border",
  "ec-rte-embed-selector-edit-form": "gap-1.5",
  "ec-rte-embed-selector-group": "gap-0.5",
  "ec-rte-embed-selector-input":
    "h-8 w-[220px] rounded-md border border-[color:var(--input,var(--border))] bg-background px-2.5 text-[0.8125rem] text-foreground [transition:border-color_150ms_ease-out,box-shadow_150ms_ease-out] focus:border-ring focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--ring)_50%,transparent)]",
  "ec-rte-embed-submit":
    "rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50",
  "ec-rte-footer":
    "min-h-9 gap-2 rounded-es-[calc(var(--radius)+3px)] rounded-ee-[calc(var(--radius)+3px)] border-t border-(--rte-hairline) bg-(--rte-strip) px-3 py-1.5 text-[0.75rem] text-muted-foreground",
  "ec-rte-footer-sticky":
    "bg-[color-mix(in_srgb,var(--rte-strip)_80%,transparent)] backdrop-blur-lg",
  "ec-rte-footer-variant-compact":
    "rounded-none last:rounded-es-[calc(var(--radius)-1px)] last:rounded-ee-[calc(var(--radius)-1px)]",
  "ec-rte-footer-variant-default":
    "min-h-8 rounded-none border-t-0 bg-transparent px-2 pt-1 pb-0",
  "ec-rte-footer-word-count": "gap-1.5 text-[0.75rem]",
  "ec-rte-footer-word-count-number": "font-medium text-foreground tabular-nums",
  "ec-rte-footer-word-count-separator":
    "size-[3px] rounded-full bg-[color-mix(in_srgb,var(--muted-foreground)_45%,transparent)]",
  "ec-rte-footer-word-count-stat": "gap-1",
  "ec-rte-footer-word-count-unit": "text-muted-foreground",
  "ec-rte-input":
    "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
  "ec-rte-link-editor": "w-72 max-w-[calc(100vw-1rem)] gap-2.5 p-2.5",
  "ec-rte-link-editor-actions": "justify-end gap-1.5",
  "ec-rte-link-editor-checkbox": "size-3.5 accent-primary",
  "ec-rte-link-editor-error": "text-xs text-destructive",
  "ec-rte-link-editor-field": "gap-1.5",
  "ec-rte-link-editor-input": "text-sm",
  "ec-rte-link-editor-label": "text-xs font-medium text-muted-foreground",
  "ec-rte-link-editor-new-tab": "gap-2 text-xs text-muted-foreground",
  "ec-rte-link-editor-remove":
    "mr-auto text-destructive hover:text-destructive",
  "ec-rte-link-editor-save": "h-7",
  "ec-rte-link-editor-text": "text-sm",
  "ec-rte-link-menu":
    "animate-rte-bubble-pop-in rounded-lg border border-[color-mix(in_srgb,var(--border)_60%,transparent)] bg-popover text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)]",
  "ec-rte-link-menu-form": "rounded-xl",
  "ec-rte-link-preview":
    "h-10 max-w-[min(28rem,calc(100vw-1rem))] gap-0.5 px-1",
  "ec-rte-link-preview-url":
    "min-w-0 px-2 text-[0.8125rem] text-muted-foreground",
  "ec-rte-link-trigger": "p-0",
  "ec-rte-popover-content":
    "w-72 gap-2.5 rounded-lg bg-popover p-2.5 text-xs text-popover-foreground shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)] ring-1 ring-border/60 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
  "ec-rte-popover-description": "text-xs/relaxed text-muted-foreground",
  "ec-rte-popover-header": "gap-1 text-xs",
  "ec-rte-popover-title": "text-sm font-medium",
  "ec-rte-resize-handle": "opacity-0 group-data-selected/embed:opacity-100",
  "ec-rte-resize-handle-bottom":
    "h-1.5 after:h-0.5 after:[transition:height_150ms_ease-out,bottom_150ms_ease-out] hover:after:h-1",
  "ec-rte-resize-handle-corner":
    "size-3 rounded-[3px] border-2 border-background bg-primary [transition:transform_150ms_ease-out] hover:[transform:scale(1.1)]",
  "ec-rte-resize-handle-edge":
    "bg-transparent [transition:opacity_150ms_ease-out,background-color_150ms_ease-out] after:rounded-[1px] after:bg-primary",
  "ec-rte-resize-handle-side":
    "w-1.5 after:w-0.5 after:[transition:width_150ms_ease-out,inset_150ms_ease-out] hover:after:w-1",
  "ec-rte-root":
    "rounded-xl border border-(--rte-hairline) bg-background [--rte-float-shadow:0_8px_30px_-12px_rgb(0_0_0/0.15)] [--rte-hairline:color-mix(in_srgb,var(--border)_60%,transparent)] [--rte-strip:color-mix(in_srgb,var(--muted)_50%,var(--background))] [transition:border-color_150ms_ease-out] [&_.rte-editor-icon]:size-4",
  "ec-rte-root-variant-compact":
    "rounded-lg data-[variant=compact]:[&_.rte-editor-icon]:size-3.5",
  "ec-rte-root-variant-default": "bg-(--rte-strip) p-[3px]",
  "ec-rte-toggle":
    "gap-1 rounded-md text-xs font-medium transition-all hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted data-[state=on]:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg:not([class*='size-'])]:size-4",
  "ec-rte-toggle-size-default":
    "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
  "ec-rte-toggle-size-lg":
    "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
  "ec-rte-toggle-size-sm":
    "h-7 min-w-7 px-2.5 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
  "ec-rte-toggle-variant-default": "bg-transparent",
  "ec-rte-toggle-variant-outline":
    "border border-input bg-transparent hover:bg-muted",
  "ec-rte-toolbar":
    "gap-1 rounded-ss-[calc(var(--radius)+3px)] rounded-se-[calc(var(--radius)+3px)] border-b border-(--rte-hairline) bg-(--rte-strip) px-2 py-1.5 [transition:background-color_150ms_ease-out]",
  "ec-rte-toolbar-mobile":
    "[@media(max-width:640px)]:[--rte-toolbar-fade-end:1.5rem] [@media(max-width:640px)]:[-ms-overflow-style:none] [@media(max-width:640px)]:[-webkit-overflow-scrolling:touch] [@media(max-width:640px)]:[mask-image:linear-gradient(to_right,transparent,black_var(--rte-toolbar-fade-start),black_calc(100%-var(--rte-toolbar-fade-end)),transparent)] [@media(max-width:640px)]:[scrollbar-width:none] [@media(max-width:640px)]:supports-[animation-timeline:scroll()]:[--rte-toolbar-fade-end:0px] [@media(max-width:640px)]:supports-[animation-timeline:scroll()]:animate-rte-toolbar-fade [@media(max-width:640px)]:supports-[animation-timeline:scroll()]:[animation-timeline:scroll(self_inline)]",
  "ec-rte-toolbar-sticky":
    "bg-[color-mix(in_srgb,var(--rte-strip)_80%,transparent)] backdrop-blur-lg",
  "ec-rte-toolbar-sticky-default":
    "-mx-[3px] -mt-[3px] rounded-ss-[calc(var(--radius)+3px)] rounded-se-[calc(var(--radius)+3px)] bg-[color-mix(in_srgb,var(--rte-strip)_85%,transparent)] p-[3px]",
  "ec-rte-toolbar-variant-compact":
    "gap-0.5 rounded-none px-1.5 py-1 first:rounded-ss-[calc(var(--radius)-1px)] first:rounded-se-[calc(var(--radius)-1px)]",
  "ec-rte-toolbar-variant-default":
    "gap-1 rounded-none border-b-0 bg-transparent px-0 pt-0 pb-1",
  "ec-rte-toolbar-variant-subtle": "gap-1 px-1.5 py-1",
  "ec-rte-tooltip-arrow":
    "size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:-translate-y-1/2 data-[side=right]:-translate-y-1/2",
  "ec-rte-tooltip-content":
    "w-fit max-w-xs gap-1.5 rounded-md bg-foreground px-2 py-1 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
} satisfies PresetSlots;
