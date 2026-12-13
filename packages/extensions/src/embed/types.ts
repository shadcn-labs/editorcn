export type EmbedKind = "audio" | "image" | "youtube" | "video";

export type EmbedAlign = "left" | "center" | "right";

export interface EmbedAttributes {
  align: EmbedAlign;
  node: EmbedKind;
  uri: string | null;
  width: number | string;
}

export interface EmbedOptions {
  HTMLAttributes: Record<string, unknown>;
}
