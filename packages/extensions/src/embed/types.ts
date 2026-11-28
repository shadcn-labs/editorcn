export interface EmbedAttributes {
  type: "audio" | "image" | "youtube" | "video";
  uri: string | null;
}

export interface EmbedOptions {
  HTMLAttributes: Record<string, unknown>;
  // Supported kinds: audio, image, video and YouTube.
}
