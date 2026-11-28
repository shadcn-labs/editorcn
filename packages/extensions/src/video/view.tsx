"use client";

import type { ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import { LinkIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { useEditable } from "../core/editor-state";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { VideoPreview } from "./preview";
import type { VideoAttributes } from "./types";

export const VideoView = ({
  editor,
  node,
  updateAttributes,
}: ReactNodeViewProps<VideoAttributes>) => {
  const value = node.attrs as VideoAttributes;
  const editable = useEditable(editor);
  const [source, setSource] = useState(value.src ?? "");

  useEffect(() => {
    setSource(value.src ?? "");
  }, [value.src]);

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();

      const src = source.trim();

      if (!src) {
        return;
      }

      setSource(src);
      updateAttributes({ src });
    },
    [source, updateAttributes]
  );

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

      {editable ? (
        <form
          className="flex items-center gap-2 px-px pt-2"
          onSubmit={handleSubmit}
        >
          <Input
            aria-label="Video URL"
            onChange={(event) => setSource(event.target.value)}
            inputMode="url"
            placeholder="/media/video.mp4 or https://example.com/video.mp4"
            type="text"
            value={source}
          />
          <Button
            className="gap-1.5"
            disabled={!source.trim()}
            size="default"
            type="submit"
          >
            <LinkIcon className="size-3.5" />
            Set source
          </Button>
        </form>
      ) : null}
    </NodeViewWrapper>
  );
};
