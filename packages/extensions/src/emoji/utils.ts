import { EMOJI_DATA } from "./data";

export interface EmojiEntry {
  emoji: string;
  keywords: string;
  name: string;
  shortcodes: string[];
  skin: number;
}

export interface EmojiGroup {
  emojis: EmojiEntry[];
  id: string;
  label: string;
}

const parse = (line: string): EmojiEntry => {
  const [emoji = "", name = "", keywords = "", skin = "0", codes = ""] =
    line.split("|");
  return {
    emoji,
    keywords,
    name,
    shortcodes: codes.split(" ").filter(Boolean),
    skin: Number(skin),
  };
};

export const EMOJI_GROUPS: EmojiGroup[] = EMOJI_DATA.map((group) => ({
  emojis: group.data.split("\n").map(parse),
  id: group.id,
  label: group.label,
}));

const ALL = EMOJI_GROUPS.flatMap((group) => group.emojis);

const bare = (emoji: string) => emoji.replaceAll("️", "");

export const sameEmoji = (a: string, b: string) => bare(a) === bare(b);

const BY_EMOJI = new Map(ALL.map((entry) => [bare(entry.emoji), entry]));

const BY_SHORTCODE = new Map<string, EmojiEntry>();
for (const entry of ALL) {
  for (const code of entry.shortcodes) {
    if (!BY_SHORTCODE.has(code)) {
      BY_SHORTCODE.set(code, entry);
    }
  }
}

export const findEmoji = (emoji: string) => BY_EMOJI.get(bare(emoji));

export const findShortcode = (shortcode: string) =>
  BY_SHORTCODE.get(shortcode.toLowerCase());

const startsWord = (text: string, term: string) =>
  text.startsWith(term) || text.includes(` ${term}`);

const rank = (entry: EmojiEntry, term: string) => {
  const phrase = term.replaceAll("_", " ");
  if (entry.shortcodes.includes(term)) {
    return 0;
  }
  if (entry.shortcodes.some((code) => code.startsWith(term))) {
    return 1;
  }
  if (startsWord(entry.name, phrase)) {
    return 2;
  }
  if (startsWord(entry.keywords, phrase)) {
    return 3;
  }
  if (
    entry.name.includes(phrase) ||
    entry.keywords.includes(phrase) ||
    entry.shortcodes.some((code) => code.includes(term))
  ) {
    return 4;
  }
  return -1;
};

export const searchEmoji = (query: string, limit = Infinity) => {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return [];
  }
  const scored: { entry: EmojiEntry; score: number }[] = [];
  for (const entry of ALL) {
    let score = 0;
    for (const term of terms) {
      const termScore = rank(entry, term);
      if (termScore < 0) {
        score = -1;
        break;
      }
      score += termScore;
    }
    if (score >= 0) {
      scored.push({ entry, score });
    }
  }
  return scored
    .toSorted((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ entry }) => entry);
};

export const matchingShortcode = (entry: EmojiEntry, query: string) => {
  const term = query.toLowerCase();
  return (
    entry.shortcodes.find((code) => code.startsWith(term)) ??
    entry.shortcodes.find((code) => code.includes(term)) ??
    entry.shortcodes[0]
  );
};

export const SKIN_TONES = [
  { label: "Default", swatch: "#ffc83d", value: "" },
  { label: "Light", swatch: "#f7dece", value: "\u{1F3FB}" },
  { label: "Medium-light", swatch: "#f3d2a2", value: "\u{1F3FC}" },
  { label: "Medium", swatch: "#d5ab88", value: "\u{1F3FD}" },
  { label: "Medium-dark", swatch: "#af7e57", value: "\u{1F3FE}" },
  { label: "Dark", swatch: "#7c533e", value: "\u{1F3FF}" },
];

export const withTone = (entry: EmojiEntry, tone: number) => {
  const modifier = SKIN_TONES[tone]?.value;
  if (!(modifier && entry.skin)) {
    return entry.emoji;
  }
  const base = entry.skin === 1 ? bare(entry.emoji) : entry.emoji;
  const [first = "", ...rest] = [...base];
  return first + modifier + rest.join("");
};

const RECENT_KEY = "editorcn:emoji-recent";
const TONE_KEY = "editorcn:emoji-tone";
const MAX_RECENT = 24;

const load = <T>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const loadTone = () => load(TONE_KEY, 0);

export const saveTone = (tone: number) => save(TONE_KEY, tone);

export const loadRecent = () =>
  load<string[]>(RECENT_KEY, []).filter((emoji) => findEmoji(emoji));

export const rememberEmoji = (entry: EmojiEntry) => {
  const next = [
    entry.emoji,
    ...loadRecent().filter((emoji) => !sameEmoji(emoji, entry.emoji)),
  ].slice(0, MAX_RECENT);
  save(RECENT_KEY, next);
  return next;
};
