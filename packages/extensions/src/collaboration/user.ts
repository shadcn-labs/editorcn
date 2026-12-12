export interface CollaborationUser {
  avatar?: string;
  color: string;
  name: string;
}

export const COLLABORATION_COLORS = [
  "#2563eb",
  "#dc2626",
  "#16a34a",
  "#9333ea",
  "#db2777",
  "#ea580c",
  "#0891b2",
  "#4f46e5",
] as const;

const GUEST_NAMES = [
  "Badger",
  "Bison",
  "Crane",
  "Falcon",
  "Fox",
  "Gecko",
  "Heron",
  "Ibex",
  "Koala",
  "Lemur",
  "Lynx",
  "Moose",
  "Narwhal",
  "Otter",
  "Owl",
  "Panda",
  "Puffin",
  "Raven",
  "Seal",
  "Tapir",
  "Walrus",
  "Wolf",
  "Yak",
  "Zebra",
];

const pick = <T>(items: readonly T[]) =>
  items[Math.floor(Math.random() * items.length)] as T;

export const createGuestUser = (): CollaborationUser => ({
  color: pick(COLLABORATION_COLORS),
  name: `Guest ${pick(GUEST_NAMES)}`,
});

export const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

export const toPresenceUser = ({
  avatar,
  color,
  name,
}: CollaborationUser): Record<string, string> =>
  avatar ? { avatar, color, name } : { color, name };
