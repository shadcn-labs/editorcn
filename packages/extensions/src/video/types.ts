export interface VideoAttributes {
  autoplay: boolean;
  controls: boolean;
  crossOrigin: "anonymous" | "use-credentials" | null;
  loop: boolean;
  muted: boolean;
  playsinline: boolean;
  poster: string | null;
  preload: "metadata" | "none" | "auto";
  src: string | null;
}
