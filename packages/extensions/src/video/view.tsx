import type { ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";

import { VideoPreview } from "./preview";
import type { VideoAttributes } from "./types";

export const VideoView = ({ node }: ReactNodeViewProps) => {
  const value = node.attrs as VideoAttributes;

  return (
    <NodeViewWrapper
      data-type="video"
      data-src={value.src}
      data-autoplay={value.autoplay}
      data-controls={value.controls}
      data-loop={value.loop}
      data-muted={value.muted}
      data-preload={value.preload}
      data-playsinline={value.playsinline}
      data-crossorigin={value.crossOrigin}
      data-poster={value.poster}
    >
      <div className="p-px">
        <VideoPreview
          src={value.src || undefined}
          autoPlay={value.autoplay}
          controls={value.controls}
          loop={value.loop}
          muted={value.muted}
          preload={value.preload}
          playsInline={value.playsinline}
          crossOrigin={value.crossOrigin}
          poster={value.poster || undefined}
        />
      </div>
    </NodeViewWrapper>
  );
};
