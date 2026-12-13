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
  "ext-emoji-tab flex ec-ext-emoji-tab items-center justify-center outline-none";

const EMOJI_BUTTON =
  "ext-emoji-option flex ec-ext-emoji-option items-center justify-center outline-none";

const SWATCH = "ext-emoji-swatch ec-ext-emoji-swatch outline-none";

const SCROLLBAR = "ec-ext-emoji-scrollbar";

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
        "ext-emoji-picker flex ec-ext-emoji-picker flex-col",
        className
      )}
    >
      <div className="ec-ext-emoji-search">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 ec-ext-emoji-search-icon" />
          <input
            ref={search}
            aria-label="Search emoji"
            autoFocus
            className="ext-input ec-ext-emoji-input outline-none [&::-webkit-search-cancel-button]:hidden"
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
        className="flex items-center justify-between ec-ext-emoji-categories"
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
          "relative ec-ext-emoji-viewport shrink overflow-y-auto",
          SCROLLBAR
        )}
        onScroll={onScroll}
      >
        {empty ? (
          <p className="ec-ext-emoji-empty">No emoji found</p>
        ) : (
          sections.map(
            (section, sectionIndex) =>
              section.emojis.length > 0 && (
                <section
                  key={section.id}
                  aria-label={section.label}
                  data-section={section.id}
                >
                  <h3 className="sticky top-0 z-10 ec-ext-emoji-section-label">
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

      <div className="flex ec-ext-emoji-footer items-center">
        {toning ? (
          <>
            <span className="ec-ext-emoji-tone-label flex-1 truncate">
              Skin tone
            </span>
            <fieldset className="flex items-center ec-ext-emoji-tones">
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
            <span aria-hidden className="ec-ext-emoji-preview-glyph">
              {preview ? withTone(preview, tone) : "🙂"}
            </span>
            <span
              className={cn(
                "flex ec-ext-emoji-preview flex-1 flex-col",
                preview
                  ? "ec-ext-emoji-preview-active"
                  : "ec-ext-emoji-preview-idle"
              )}
            >
              <span className="truncate ec-ext-emoji-preview-name">
                {preview ? capitalize(preview.name) : "Pick an emoji"}
              </span>
              {preview?.shortcodes[0] && (
                <span className="truncate ec-ext-emoji-preview-shortcode">
                  :{preview.shortcodes[0]}:
                </span>
              )}
            </span>
            <button
              aria-label={`Skin tone: ${SKIN_TONES[tone]?.label ?? "Default"}`}
              className="flex ec-ext-emoji-tone-btn items-center justify-center outline-none"
              onClick={() => setToning(true)}
              title="Skin tone"
              type="button"
            >
              <span
                className="ec-ext-emoji-tone-swatch"
                style={{ background: SKIN_TONES[tone]?.swatch }}
              />
            </button>
          </>
        )}
      </div>
    </div>
  );
};
