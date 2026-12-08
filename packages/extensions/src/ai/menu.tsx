"use client";

import type { Editor } from "@tiptap/core";
import {
  AlignLeft,
  ArrowUp,
  Check,
  Expand,
  Feather,
  ListTodo,
  LoaderCircle,
  MessageSquareText,
  PenLine,
  RotateCcw,
  Shrink,
  Sparkles,
  SpellCheck,
  Square,
  WandSparkles,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { KeyboardEvent, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";

import { aiPluginKey } from ".";
import { useToolbar, useToolbarEditor } from "../core/context";
import { extensionPresent } from "../core/detection";
import type { ToolbarComponentProps } from "../core/types";
import { Button } from "../ui/button";
import { DropdownMenuContent } from "../ui/dropdown-content";
import { DropdownMenuItem } from "../ui/dropdown-item";
import { cn } from "../ui/utils";
import { DEFAULT_AI_PRESETS } from "./prompt";
import type { AiPreset, AiState } from "./types";

export interface AiMenuProps extends ToolbarComponentProps {
  presets?: AiPreset[];
  icons?: Partial<Record<string, ReactNode>>;
}

interface MenuItem {
  group?: string;
  hint?: string;
  icon: ReactNode;
  id: string;
  label: string;
  run: () => void;
}

const DEFAULT_ICONS: Record<string, ReactNode> = {
  "action-items": <ListTodo />,
  continue: <PenLine />,
  "fix-spelling": <SpellCheck />,
  improve: <WandSparkles />,
  longer: <Expand />,
  shorter: <Shrink />,
  simplify: <Feather />,
  summarize: <AlignLeft />,
};

const GAP = 8;
const MAX_WIDTH = 576;
const MIN_LIST = 120;
const isMac = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform);

const acceptHint = () => (isMac() ? "⌘↵" : "Ctrl ↵");

const FLOATING_SHADOW = "shadow-[0_8px_30px_-12px_rgb(0_0_0/0.15)]";

const readState = (editor: Editor): AiState | undefined =>
  aiPluginKey.getState(editor.state);

const useAiState = (editor: Editor | null) => {
  const [state, setState] = useState(() =>
    editor ? readState(editor) : undefined
  );
  useEffect(() => {
    if (!editor) {
      return;
    }
    const update = () => setState(readState(editor));
    update();
    editor.on("transaction", update);
    return () => {
      editor.off("transaction", update);
    };
  }, [editor]);
  return state;
};

const anchorRect = (editor: Editor, ai: AiState) => {
  const { view } = editor;
  if (ai.status !== "idle") {
    const preview = view.dom.querySelector(".ext-ai-preview");
    return preview ? preview.getBoundingClientRect() : null;
  }
  try {
    const { size } = view.state.doc.content;
    const start = view.coordsAtPos(Math.min(ai.from, size));
    const end = view.coordsAtPos(Math.min(ai.to, size));
    return { bottom: end.bottom, top: start.top };
  } catch {
    return null;
  }
};

const TOUCH_QUERY = "(hover: none) and (pointer: coarse)";

const useSheet = () => {
  const [sheet, setSheet] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia(TOUCH_QUERY).matches
  );
  useEffect(() => {
    const query = window.matchMedia(TOUCH_QUERY);
    const update = () => setSheet(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return sheet;
};

const DOCK_GAP = 4;

const findDock = (editor: Editor) => {
  let node = editor.view.dom.parentElement;
  while (node) {
    const dock = node.querySelector<HTMLElement>(":scope > [data-editor-dock]");
    if (dock) {
      const rect = dock.getBoundingClientRect();
      return rect.height > 0 ? rect : null;
    }
    node = node.parentElement;
  }
  return null;
};

const placeSheet = (editor: Editor, element: HTMLElement) => {
  const viewport = window.visualViewport;
  const viewTop = viewport?.offsetTop ?? 0;
  const viewHeight = viewport?.height ?? window.innerHeight;
  const dock = findDock(editor);
  const left = dock ? dock.left : (viewport?.offsetLeft ?? 0);
  const width = dock ? dock.width : (viewport?.width ?? window.innerWidth);
  const bottom = dock ? dock.top - DOCK_GAP : viewTop + viewHeight - GAP;
  const bar = element.querySelector<HTMLElement>(".ext-ai-bar");
  const room = bottom - viewTop - GAP * 2 - (bar?.offsetHeight ?? 0);
  element.style.setProperty(
    "--ext-ai-list-max",
    `${Math.max(MIN_LIST, Math.min(viewHeight * 0.5, room))}px`
  );
  element.dataset.side = "top";
  element.style.width = `${width - GAP * 2}px`;
  element.style.left = `${left + GAP}px`;
  element.style.top = `${bottom - element.offsetHeight}px`;
  element.style.visibility = "visible";
};

const usePlacement = (editor: Editor, sheet: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let frame = 0;
    const place = () => {
      const element = ref.current;
      if (sheet && element && !editor.isDestroyed) {
        placeSheet(editor, element);
        frame = requestAnimationFrame(place);
        return;
      }
      const ai = readState(editor);
      const rect = ai && anchorRect(editor, ai);
      if (element && rect && !editor.isDestroyed) {
        const box = editor.view.dom.getBoundingClientRect();
        const style = getComputedStyle(editor.view.dom);
        const inset = Number.parseFloat(style.paddingLeft) || 0;
        const textLeft = box.left + inset;
        const textWidth =
          box.width - inset - (Number.parseFloat(style.paddingRight) || 0);
        const width = Math.min(
          textWidth,
          MAX_WIDTH,
          window.innerWidth - GAP * 2
        );
        const bar = element.querySelector<HTMLElement>(".ext-ai-bar");
        const barHeight = bar?.offsetHeight ?? 0;
        const listHeight = element.offsetHeight - barHeight;
        const bottom = window.innerHeight - GAP;
        let barTop = rect.bottom + GAP;
        let reverse = false;
        if (barTop + barHeight + MIN_LIST > bottom) {
          const above = rect.top - GAP - element.offsetHeight;
          if (ai.status === "idle" && above > GAP) {
            barTop = above;
          } else {
            reverse = true;
            barTop = Math.min(barTop, bottom - barHeight);
          }
        }
        const room = reverse
          ? barTop - GAP * 2
          : bottom - barTop - barHeight - GAP;
        element.style.setProperty(
          "--ext-ai-list-max",
          `${Math.max(MIN_LIST, room)}px`
        );
        element.dataset.side = reverse ? "top" : "bottom";
        const top = reverse ? barTop - listHeight : barTop;
        const left = Math.max(
          GAP,
          Math.min(textLeft, window.innerWidth - width - GAP)
        );
        element.style.width = `${width}px`;
        element.style.left = `${left}px`;
        element.style.top = `${top}px`;
        element.style.visibility = "visible";
      }
      frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [editor, sheet]);
  return ref;
};

const useSheetScroll = (
  editor: Editor,
  ref: RefObject<HTMLDivElement | null>,
  sheet: boolean,
  ai: AiState
) => {
  useEffect(() => {
    if (!sheet || ai.status === "idle") {
      return;
    }
    const frame = requestAnimationFrame(() => {
      const preview =
        editor.view.dom.querySelector<HTMLElement>(".ext-ai-preview");
      const menu = ref.current;
      if (!(preview && menu)) {
        return;
      }
      const covered = window.innerHeight - menu.getBoundingClientRect().top;
      preview.style.scrollMarginBottom = `${covered + GAP}px`;
      preview.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [ai.status, ai.text, editor, ref, sheet]);
};

interface MenuGroup {
  items: [MenuItem, number][];
  name?: string;
}

const SheetList = ({
  groups,
  selected,
  setActive,
}: {
  groups: MenuGroup[];
  selected: number;
  setActive: (index: number) => void;
}) => {
  const [activeItem, setActiveItem] = useState<HTMLElement | null>(null);
  return (
    <DropdownMenuContent
      activeItem={activeItem}
      className="ext-ai-list w-full max-h-(--ext-ai-list-max) origin-bottom-left overflow-y-auto [scrollbar-width:thin]"
    >
      {groups.map((group) => (
        <div key={group.name ?? group.items[0]?.[0].id} role="group">
          {group.name && (
            <div className="px-2 pt-1.5 pb-1 text-xs text-muted-foreground">
              {group.name}
            </div>
          )}
          {group.items.map(([item, index]) => (
            <DropdownMenuItem
              key={item.id}
              ref={index === selected ? setActiveItem : undefined}
              className="ext-ai-item [&>svg]:text-muted-foreground"
              onClick={item.run}
              onMouseDown={(event) => event.preventDefault()}
              onPointerMove={() => setActive(index)}
            >
              {item.icon}
              <span className="flex-1 truncate">{item.label}</span>
            </DropdownMenuItem>
          ))}
        </div>
      ))}
    </DropdownMenuContent>
  );
};

const PromptBar = ({
  inputRef,
  onChange,
  onSend,
  onStop,
  placeholder,
  query,
  sheet,
  streaming,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  placeholder: string;
  query: string;
  sheet: boolean;
  streaming: boolean;
}) => {
  const { labels } = useToolbar();
  const surface = sheet
    ? "ext-dropdown-content ec-ext-dropdown-content w-full py-0 pr-1 pl-2"
    : cn(
        "rounded-lg bg-popover pr-1 pl-3 ring-1 ring-border/60",
        FLOATING_SHADOW
      );
  return (
    <div
      className={cn(
        surface,
        "ext-ai-bar flex h-9 w-full animate-ext-pop-in items-center gap-2 motion-reduce:animate-none [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground"
      )}
    >
      {streaming ? (
        <LoaderCircle className="animate-spin motion-reduce:animate-none" />
      ) : (
        <Sparkles />
      )}
      <input
        ref={inputRef}
        aria-label={labels.aiAsk}
        className="ext-ai-input h-full min-w-0 flex-1 border-none bg-transparent text-[0.8125rem] text-foreground outline-none placeholder:text-muted-foreground read-only:cursor-default"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        readOnly={streaming}
        value={streaming ? "" : query}
      />
      {streaming ? (
        <Button
          className="h-7 text-muted-foreground"
          onClick={onStop}
          onMouseDown={(event) => event.preventDefault()}
        >
          <Square className="size-3! fill-current" />
          {labels.aiStop}
        </Button>
      ) : (
        <Button
          className="h-7 w-7 bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
          disabled={!query.trim()}
          onClick={onSend}
          onMouseDown={(event) => event.preventDefault()}
          size="icon-sm"
          tooltip={labels.aiSend}
        >
          <ArrowUp />
        </Button>
      )}
    </div>
  );
};

const AiMenuPanel = ({
  ai,
  editor,
  icons,
  presets,
}: {
  ai: AiState;
  editor: Editor;
  icons: Record<string, ReactNode>;
  presets: AiPreset[];
}) => {
  const { labels } = useToolbar();
  const sheet = useSheet();
  const ref = usePlacement(editor, sheet);
  const inputRef = useRef<HTMLInputElement>(null);
  const [prompting, setPrompting] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [activeStatus, setActiveStatus] = useState(ai.status);
  const streaming = ai.status === "streaming";
  const shortcuts =
    editor.extensionManager.extensions.find((ext) => ext.name === "ai")?.options
      .shortcuts !== false;
  const showHints = shortcuts && !sheet;

  if (activeStatus !== ai.status) {
    setActiveStatus(ai.status);
    setActive(-1);
    setPrompting(false);
  }
  const trimmed = query.trim();

  const submit = useCallback(
    (options: { prompt: string; mode?: AiPreset["mode"]; task?: string }) => {
      editor.commands.aiSubmit(options);
      setQuery("");
      setActive(-1);
      setPrompting(false);
    },
    [editor]
  );

  const close = useCallback(() => {
    if (!editor.commands.aiDiscard()) {
      editor.commands.aiClose();
    }
    editor.commands.focus();
  }, [editor]);

  const accept = useCallback(() => {
    editor.chain().focus().aiAccept().run();
  }, [editor]);

  const openPrompt = useCallback((text = "") => {
    setQuery(text);
    setActive(-1);
    setPrompting(true);
  }, []);

  const items: MenuItem[] = (() => {
    if (ai.status === "idle") {
      const hasSelection = ai.from < ai.to;
      const needle = prompting ? trimmed.toLowerCase() : "";
      const custom: MenuItem[] = prompting
        ? []
        : [
            {
              icon: <MessageSquareText />,
              id: "custom",
              label: labels.aiCustom,
              run: () => openPrompt(),
            },
          ];
      return [
        ...custom,
        ...presets
          .filter((preset) => hasSelection || preset.mode !== "replace")
          .filter((preset) => preset.label.toLowerCase().includes(needle))
          .map((preset) => ({
            group: preset.group,
            icon: icons[preset.id] ?? <Sparkles />,
            id: preset.id,
            label: preset.label,
            run: () =>
              submit({
                mode: preset.mode,
                prompt: preset.prompt,
                task: preset.id,
              }),
          })),
      ];
    }
    if (ai.status === "done" && prompting) {
      return [];
    }
    if (ai.status === "done") {
      return [
        {
          hint: showHints ? acceptHint() : undefined,
          icon: <Check />,
          id: "accept",
          label: labels.aiAccept,
          run: accept,
        },
        {
          hint: showHints ? "Esc" : undefined,
          icon: <X />,
          id: "discard",
          label: labels.aiDiscard,
          run: close,
        },
        {
          icon: <RotateCcw />,
          id: "retry",
          label: labels.aiRetry,
          run: () => editor.commands.aiRetry(),
        },
        {
          icon: <MessageSquareText />,
          id: "custom",
          label: labels.aiCustom,
          run: () => openPrompt(),
        },
      ];
    }
    if (ai.status === "error") {
      return [
        {
          icon: <RotateCcw />,
          id: "retry",
          label: labels.aiRetry,
          run: () => editor.commands.aiRetry(),
        },
        {
          hint: showHints ? "Esc" : undefined,
          icon: <X />,
          id: "discard",
          label: labels.aiDiscard,
          run: close,
        },
      ];
    }
    return [];
  })();

  let selected = active < items.length ? active : -1;
  if (selected === -1) {
    selected = prompting && trimmed ? -1 : 0;
  }

  const canPrompt = ai.status === "idle" || ai.status === "done";
  const showBar = streaming || (prompting && canPrompt);

  useEffect(() => {
    const target = showBar && !streaming ? inputRef.current : ref.current;
    if (target && !target.contains(document.activeElement)) {
      target.focus({ preventScroll: true });
    }
  }, [ai.status, ref, showBar, streaming]);

  useSheetScroll(editor, ref, sheet, ai);

  useEffect(() => {
    if (ai.status !== "idle") {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        editor.commands.aiClose();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
    };
  }, [ai.status, editor, ref]);

  const handleEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (prompting && canPrompt) {
      event.preventDefault();
      setPrompting(false);
      setQuery("");
      setActive(-1);
    } else if (shortcuts || ai.status === "idle") {
      event.preventDefault();
      close();
    }
  };

  const handleEnter = (event: KeyboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.metaKey || event.ctrlKey) {
      if (shortcuts && ai.status === "done") {
        accept();
      }
    } else if (!streaming && selected === -1) {
      submit({ prompt: trimmed });
    } else if (!streaming) {
      items[selected]?.run();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = items.length;
    const typing =
      event.key.length === 1 &&
      !(event.metaKey || event.ctrlKey || event.altKey);
    if (typing && !prompting && canPrompt) {
      event.preventDefault();
      openPrompt(event.key.trim());
    } else if (event.key === "Escape") {
      handleEscape(event);
    } else if (event.key === "Enter") {
      handleEnter(event);
    } else if (event.key === "ArrowDown" && count > 0) {
      event.preventDefault();
      setActive((selected + 1) % count);
    } else if (event.key === "ArrowUp" && count > 0) {
      event.preventDefault();
      setActive((selected - 1 + count) % count);
    }
  };

  const placeholder = {
    done: labels.aiFollowUp,
    error: labels.aiPlaceholder,
    idle: labels.aiPlaceholder,
    streaming: labels.aiWriting,
  }[ai.status];

  const groups: MenuGroup[] = [];
  for (const [index, item] of items.entries()) {
    const last = groups.at(-1);
    if (last && last.name === item.group) {
      last.items.push([item, index]);
    } else {
      groups.push({ items: [[item, index]], name: item.group });
    }
  }

  return (
    <div
      ref={ref}
      data-ext-floating
      role="dialog"
      aria-label={labels.aiAsk}
      className="ext-ai-menu fixed top-0 left-0 z-60 flex flex-col items-start gap-1.5 text-popover-foreground outline-none data-[side=top]:flex-col-reverse"
      onKeyDown={handleKeyDown}
      style={{ visibility: "hidden" }}
      tabIndex={-1}
    >
      {showBar && (
        <PromptBar
          inputRef={inputRef}
          onChange={(value) => {
            setQuery(value);
            setActive(-1);
          }}
          onSend={() => submit({ prompt: trimmed })}
          onStop={() => editor.commands.aiStop()}
          placeholder={placeholder}
          query={query}
          sheet={sheet}
          streaming={streaming}
        />
      )}
      {sheet && items.length > 0 && (
        <SheetList groups={groups} selected={selected} setActive={setActive} />
      )}
      {!sheet && items.length > 0 && (
        <div
          role="menu"
          className={cn(
            "ext-ai-list w-60 max-h-[min(18rem,var(--ext-ai-list-max))] max-w-full animate-ext-pop-in overflow-y-auto rounded-lg [scrollbar-width:thin] bg-popover p-1 ring-1 ring-border/60 motion-reduce:animate-none",
            FLOATING_SHADOW
          )}
        >
          {groups.map((group) => (
            <div key={group.name ?? group.items[0]?.[0].id} role="group">
              {group.name && (
                <div className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
                  {group.name}
                </div>
              )}
              {group.items.map(([item, index]) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  data-active={index === selected || undefined}
                  className={cn(
                    "ext-ai-item flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border-none bg-transparent px-2 text-left text-[0.8125rem] text-popover-foreground [transition:background-color_100ms_ease-out] data-active:bg-accent data-active:text-accent-foreground [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground"
                  )}
                  onClick={item.run}
                  onMouseDown={(event) => event.preventDefault()}
                  onPointerMove={() => setActive(index)}
                >
                  {item.icon}
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.hint && (
                    <kbd className="font-sans text-xs text-muted-foreground">
                      {item.hint}
                    </kbd>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AiMenu = ({
  editor: editorProp,
  icons,
  presets = DEFAULT_AI_PRESETS,
}: AiMenuProps) => {
  const editor = useToolbarEditor(editorProp);
  const ai = useAiState(editor);

  if (!(editor && ai?.open && editor.isEditable)) {
    return null;
  }

  return createPortal(
    <AiMenuPanel
      ai={ai}
      editor={editor}
      icons={{ ...DEFAULT_ICONS, ...icons }}
      presets={presets}
    />,
    document.body
  );
};

export interface AiBubbleButtonProps extends ToolbarComponentProps {
  label?: string;
}

export const AiBubbleButton = ({
  className,
  editor: editorProp,
  label,
}: AiBubbleButtonProps) => {
  const { labels } = useToolbar();
  const editor = useToolbarEditor(editorProp);

  if (!(editor && extensionPresent(editor, "ai"))) {
    return null;
  }

  return (
    <Button
      className={cn("ext-ai-bubble-btn", className)}
      onClick={() => editor.commands.aiOpen()}
      onMouseDown={(event) => event.preventDefault()}
    >
      <Sparkles />
      {label ?? labels.aiAsk}
    </Button>
  );
};
