import type { PresetSlots } from "../types.ts";

export const editor = {
  "ec-rte-bubble-dropdown": "border-border",
  "ec-rte-bubble-menu": "border-border",
  "ec-rte-content-variant-default":
    "border border-(--rte-hairline) shadow-none dark:bg-[var(--card,var(--background))]",
  "ec-rte-dialog-content": "rounded-none",
  "ec-rte-embed-selector": "border-border",
  "ec-rte-footer": "rounded-es-none rounded-ee-none",
  "ec-rte-link-menu": "border-border",
  "ec-rte-popover-content": "ring-border",
  "ec-rte-root": "rounded-none [--rte-hairline:var(--border)]",
  "ec-rte-root-variant-default": "p-1",
  "ec-rte-toolbar": "rounded-ss-none rounded-se-none",
  "ec-rte-toolbar-sticky-default":
    "-mx-1 -mt-1 rounded-ss-none rounded-se-none p-1",
} satisfies PresetSlots;
