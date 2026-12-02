"use client";

import {
  Apple,
  Clock,
  Flag,
  Hash,
  Lightbulb,
  PawPrint,
  Plane,
  Search,
  Smile,
  Trophy,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { cn } from "../ui/utils";
import type { EmojiEntry, EmojiGroup } from "./utils";
import {
  EMOJI_GROUPS,
  SKIN_TONES,
  findEmoji,
  loadRecent,
  loadTone,
  rememberEmoji,
  saveTone,
  searchEmoji,
  withTone,
} from "./utils";

const TABS = [
  { icon: Clock, id: "recent", label: "Recent" },
  { icon: Smile, id: "smileys", label: "Smileys" },
  { icon: Users, id: "people", label: "People" },
  { icon: PawPrint, id: "nature", label: "Nature" },
  { icon: Apple, id: "food", label: "Food & drink" },
  { icon: Plane, id: "travel", label: "Travel & places" },
  { icon: Trophy, id: "activities", label: "Activities" },
  { icon: Lightbulb, id: "objects", label: "Objects" },
  { icon: Hash, id: "symbols", label: "Symbols" },
  { icon: Flag, id: "flags", label: "Flags" },
];

const ICON_TAB =
  "ext-emoji-tab flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none [transition:background-color_150ms_ease-out,color_150ms_ease-out] hover:bg-muted hover:text-foreground focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_50%,transparent)] aria-selected:bg-muted aria-selected:text-foreground motion-reduce:transition-none [&_svg]:size-4";

const EMOJI_BUTTON =
  "ext-emoji-option flex size-9 items-center justify-center rounded-md text-[1.25rem] leading-none outline-none [transition:background-color_150ms_ease-out] hover:bg-muted focus-visible:bg-muted focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_50%,transparent)] motion-reduce:transition-none";

const SWATCH =
  "ext-emoji-swatch size-5 rounded-full border border-border/60 outline-none [transition:transform_150ms_ease-out] active:scale-[0.96] aria-pressed:shadow-[0_0_0_2px_var(--popover),0_0_0_4px_var(--ring)] focus-visible:shadow-[0_0_0_2px_var(--popover),0_0_0_4px_color-mix(in_srgb,var(--ring)_50%,transparent)] motion-reduce:transition-none";

const SCROLLBAR =
  "[scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent";

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const nearestInRow = (
  buttons: HTMLElement[],
  current: HTMLElement,
  direction: 1 | -1
) => {
  const candidates = buttons.filter((button) =>
    direction > 0
      ? button.offsetTop > current.offsetTop
      : button.offsetTop < current.offsetTop
  );
  if (candidates.length === 0) {
    return null;
  }
  const tops = candidates.map((button) => button.offsetTop);
  const rowTop = direction > 0 ? Math.min(...tops) : Math.max(...tops);
  let best: HTMLElement | null = null;
  for (const button of candidates) {
    if (
      button.offsetTop === rowTop &&
      (!best ||
        Math.abs(button.offsetLeft - current.offsetLeft) <
          Math.abs(best.offsetLeft - current.offsetLeft))
    ) {
      best = button;
    }
  }
  return best;
};

export interface EmojiPickerProps {
  className?: string;
  onSelect: (emoji: string) => void;
}

export const EmojiPicker = ({ className, onSelect }: EmojiPickerProps) => {
  const [query, setQuery] = useState("");
  const [tone, setTone] = useState(loadTone);
  const [toning, setToning] = useState(false);
  const [recent, setRecent] = useState(loadRecent);
  const [active, setActive] = useState(() =>
    recent.length > 0 ? "recent" : "smileys"
  );
  const [preview, setPreview] = useState<EmojiEntry | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const pendingJump = useRef<string | null>(null);

  const searching = query.trim().length > 0;

  const sections = useMemo<EmojiGroup[]>(() => {
    if (searching) {
      return [
        { emojis: searchEmoji(query), id: "search", label: "Search results" },
      ];
    }
    const recents = recent.flatMap((emoji) => findEmoji(emoji) ?? []);
    return recents.length > 0
      ? [{ emojis: recents, id: "recent", label: "Recent" }, ...EMOJI_GROUPS]
      : EMOJI_GROUPS;
  }, [query, recent, searching]);

  const tabs = TABS.filter((tab) => tab.id !== "recent" || recent.length > 0);

  const scrollToSection = (id: string) => {
    const node = viewport.current?.querySelector<HTMLElement>(
      `[data-section="${id}"]`
    );
    viewport.current?.scrollTo({ top: node?.offsetTop ?? 0 });
  };

  useEffect(() => {
    if (pendingJump.current) {
      scrollToSection(pendingJump.current);
      pendingJump.current = null;
    }
  }, [sections]);

  const jumpTo = (id: string) => {
    setActive(id);
    if (searching) {
      pendingJump.current = id;
      setQuery("");
      return;
    }
    scrollToSection(id);
  };

  const pick = (entry: EmojiEntry) => {
    setRecent(rememberEmoji(entry));
    onSelect(withTone(entry, tone));
  };

  const onScroll = () => {
    const el = viewport.current;
    if (!el || searching) {
      return;
    }
    const nodes = [...el.querySelectorAll<HTMLElement>("[data-section]")];
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const current = atBottom
      ? nodes.at(-1)
      : nodes.findLast((node) => node.offsetTop - 4 <= el.scrollTop);
    setActive(current?.dataset.section ?? sections[0]?.id ?? "smileys");
  };

  const emojiButtons = () => [
    ...(viewport.current?.querySelectorAll<HTMLElement>("[data-emoji]") ?? []),
  ];

  const onGridKeyDown = (event: KeyboardEvent) => {
    const buttons = emojiButtons();
    const index = buttons.indexOf(document.activeElement as HTMLElement);
    const current = buttons[index];
    if (!current) {
      return;
    }
    let next: HTMLElement | null | undefined;
    if (event.key === "ArrowLeft") {
      next = buttons[index - 1];
    } else if (event.key === "ArrowRight") {
      next = buttons[index + 1];
    } else if (event.key === "ArrowDown") {
      next = nearestInRow(buttons, current, 1);
    } else if (event.key === "ArrowUp") {
      next = nearestInRow(buttons, current, -1) ?? search.current;
    } else {
      return;
    }
    event.preventDefault();
    next?.focus();
    next?.scrollIntoView({ block: "nearest" });
  };

  const empty = sections.every((section) => section.emojis.length === 0);

  return (
    <div
      className={cn(
        "ext-emoji-picker flex min-h-0 w-80 flex-col text-popover-foreground",
        className
      )}
    >
      <div className="p-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={search}
            aria-label="Search emoji"
            autoFocus
            className="ext-input h-8 w-full rounded-lg border border-border bg-background pr-2.5 pl-8 text-[0.8125rem] text-foreground outline-none [transition:border-color_150ms_ease-out,box-shadow_150ms_ease-out] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_30%,transparent)] [&::-webkit-search-cancel-button]:hidden"
            onChange={(event) => {
              setQuery(event.target.value);
              viewport.current?.scrollTo({ top: 0 });
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                emojiButtons()[0]?.focus();
              }
              const composing =
                event.nativeEvent.isComposing || event.keyCode === 229;
              if (event.key === "Enter" && !composing) {
                event.preventDefault();
                const first = sections[0]?.emojis[0];
                if (first) {
                  pick(first);
                }
              }
            }}
            placeholder="Search emoji"
            type="search"
            value={query}
          />
        </div>
      </div>

      <div
        aria-label="Emoji categories"
        className="flex items-center justify-between px-2 pb-1.5"
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            aria-label={tab.label}
            aria-selected={!searching && active === tab.id}
            className={ICON_TAB}
            onClick={() => jumpTo(tab.id)}
            role="tab"
            title={tab.label}
            type="button"
          >
            <tab.icon />
          </button>
        ))}
      </div>

      <div
        ref={viewport}
        className={cn(
          "relative h-64 min-h-24 shrink overflow-y-auto border-t border-border/60 px-2 pb-2",
          SCROLLBAR
        )}
        onScroll={onScroll}
      >
        {empty ? (
          <p className="py-12 text-center text-[0.8125rem] text-muted-foreground">
            No emoji found
          </p>
        ) : (
          sections.map(
            (section, sectionIndex) =>
              section.emojis.length > 0 && (
                <section
                  key={section.id}
                  aria-label={section.label}
                  data-section={section.id}
                >
                  <h3 className="sticky top-0 z-10 bg-popover px-1 pt-2 pb-1 text-[0.75rem] font-medium text-muted-foreground">
                    {section.label}
                  </h3>
                  <div className="grid grid-cols-8">
                    {section.emojis.map((entry, index) => (
                      <button
                        key={entry.emoji}
                        aria-label={entry.name}
                        className={EMOJI_BUTTON}
                        data-emoji
                        onClick={() => pick(entry)}
                        onFocus={() => setPreview(entry)}
                        onKeyDown={onGridKeyDown}
                        onMouseEnter={() => setPreview(entry)}
                        tabIndex={sectionIndex === 0 && index === 0 ? 0 : -1}
                        type="button"
                      >
                        {withTone(entry, tone)}
                      </button>
                    ))}
                  </div>
                </section>
              )
          )
        )}
      </div>

      <div className="flex h-12 items-center gap-2.5 border-t border-border/60 px-2">
        {toning ? (
          <>
            <span className="min-w-0 flex-1 truncate pl-1 text-[0.8125rem] text-muted-foreground">
              Skin tone
            </span>
            <fieldset className="flex items-center gap-2 pr-1.5">
              <legend className="sr-only">Skin tone</legend>
              {SKIN_TONES.map((option, index) => (
                <button
                  key={option.label}
                  aria-label={option.label}
                  aria-pressed={tone === index}
                  autoFocus={tone === index}
                  className={SWATCH}
                  onClick={() => {
                    setTone(index);
                    saveTone(index);
                    setToning(false);
                    requestAnimationFrame(() => search.current?.focus());
                  }}
                  style={{ background: option.swatch }}
                  title={option.label}
                  type="button"
                />
              ))}
            </fieldset>
          </>
        ) : (
          <>
            <span
              aria-hidden
              className="w-8 text-center text-[1.5rem] leading-none"
            >
              {preview ? withTone(preview, tone) : "🙂"}
            </span>
            <span
              className={cn(
                "flex min-w-0 flex-1 flex-col leading-tight",
                preview ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <span className="truncate text-[0.8125rem]">
                {preview ? capitalize(preview.name) : "Pick an emoji"}
              </span>
              {preview?.shortcodes[0] && (
                <span className="truncate font-mono text-[0.6875rem] text-muted-foreground">
                  :{preview.shortcodes[0]}:
                </span>
              )}
            </span>
            <button
              aria-label={`Skin tone: ${SKIN_TONES[tone]?.label ?? "Default"}`}
              className="flex size-7 items-center justify-center rounded-md outline-none [transition:background-color_150ms_ease-out] hover:bg-muted focus-visible:shadow-[0_0_0_2px_color-mix(in_srgb,var(--ring)_50%,transparent)] motion-reduce:transition-none"
              onClick={() => setToning(true)}
              title="Skin tone"
              type="button"
            >
              <span
                className="size-4 rounded-full border border-border/60"
                style={{ background: SKIN_TONES[tone]?.swatch }}
              />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
