"use client";

import { ReactRenderer } from "@tiptap/react";
import type {
  SuggestionKeyDownProps,
  SuggestionOptions,
  SuggestionProps,
} from "@tiptap/suggestion";
import {
  forwardRef,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { DropdownMenuContent } from "../ui/dropdown-content";
import { DropdownMenuItem } from "../ui/dropdown-item";
import type { EmojiEntry } from "./utils";
import { loadTone, matchingShortcode, withTone } from "./utils";

type EmojiListProps = SuggestionProps<EmojiEntry, EmojiEntry>;

interface EmojiListHandle {
  onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const EmojiList = forwardRef<EmojiListHandle, EmojiListProps>(
  ({ command, editor, items, query }, ref) => {
    const listId = useId();
    const [selected, setSelected] = useState(0);
    const [activeItem, setActiveItem] = useState<HTMLElement | null>(null);
    const [tone] = useState(loadTone);
    const listRef = useRef<HTMLDivElement>(null);

    const [prevItems, setPrevItems] = useState(items);
    if (prevItems !== items) {
      setPrevItems(items);
      setSelected(0);
    }

    useLayoutEffect(() => {
      const item =
        listRef.current?.querySelectorAll<HTMLElement>("[data-dropdown-item]")[
          selected
        ] ?? null;
      setActiveItem(item);
      item?.scrollIntoView({ block: "nearest" });
    }, [items, selected]);

    useLayoutEffect(() => {
      const { dom } = editor.view;
      if (items.length === 0) {
        return;
      }
      dom.setAttribute("aria-controls", listId);
      dom.setAttribute("aria-activedescendant", `${listId}-${selected}`);
      return () => {
        dom.removeAttribute("aria-activedescendant");
        dom.removeAttribute("aria-controls");
      };
    }, [editor, items.length, listId, selected]);

    const select = (index: number) => {
      const item = items[index];
      if (item) {
        command(item);
      }
    };

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }) => {
        if (items.length === 0) {
          return false;
        }
        if (event.key === "ArrowUp") {
          setSelected((selected + items.length - 1) % items.length);
          return true;
        }
        if (event.key === "ArrowDown") {
          setSelected((selected + 1) % items.length);
          return true;
        }
        const composing = event.isComposing || event.keyCode === 229;
        if ((event.key === "Enter" && !composing) || event.key === "Tab") {
          select(selected);
          return true;
        }
        return false;
      },
    }));

    if (items.length === 0) {
      return null;
    }

    return (
      <DropdownMenuContent
        activeItem={activeItem}
        aria-label="Emoji"
        className="ext-emoji-list z-60 max-h-72 w-72 overflow-y-auto"
        id={listId}
        ref={listRef}
        role="listbox"
      >
        {items.map((item, index) => {
          const shortcode = matchingShortcode(item, query);
          return (
            <DropdownMenuItem
              aria-selected={index === selected}
              className="gap-2.5"
              id={`${listId}-${index}`}
              key={item.emoji}
              onClick={() => select(index)}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setSelected(index)}
              role="option"
            >
              <span
                aria-hidden
                className="ext-emoji-glyph flex size-6 shrink-0 items-center justify-center text-[1.125rem] leading-none"
              >
                {withTone(item, tone)}
              </span>
              <span className="ext-emoji-name min-w-0 flex-1 truncate">
                {capitalize(item.name)}
              </span>
              {shortcode && (
                <span className="ext-emoji-shortcode max-w-28 shrink-0 truncate font-mono text-[0.6875rem] text-muted-foreground">
                  :{shortcode}:
                </span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    );
  }
);
EmojiList.displayName = "EmojiList";

export const renderEmojiList = (): ReturnType<
  NonNullable<SuggestionOptions<EmojiEntry>["render"]>
> => {
  let component: ReactRenderer<EmojiListHandle, EmojiListProps> | null = null;
  let unmount: (() => void) | null = null;

  return {
    onExit: () => {
      unmount?.();
      component?.destroy();
      component = null;
      unmount = null;
    },
    onKeyDown: (props) => component?.ref?.onKeyDown(props) ?? false,
    onStart: (props) => {
      component = new ReactRenderer(EmojiList, {
        editor: props.editor,
        props,
      });
      unmount = props.mount(component.element as HTMLElement);
    },
    onUpdate: (props) => {
      component?.updateProps(props);
    },
  };
};
