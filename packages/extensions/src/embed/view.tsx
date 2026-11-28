"use client";

import type { ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import {
  AlertCircleIcon,
  AudioLinesIcon,
  FileIcon,
  Image as ImageIcon,
  LinkIcon,
  PlayIcon,
  VideoIcon,
  XIcon,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Popover } from "../ui/popover";
import { cn } from "../ui/utils";
import type { EmbedAttributes } from "./types";

const urlSchema = {
  parse: (value: string) => {
    const url = new URL(value.trim());

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Enter a valid URL");
    }

    return url.toString();
  },
};

const getYouTubeId = (url: string): string | null => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1] ?? null;
    }
  }
  return /^[a-zA-Z0-9_-]{11}$/.test(url) ? url : null;
};

export const EmbedView = ({
  node,
  editor,
  deleteNode,
  updateAttributes,
}: ReactNodeViewProps) => {
  const attrs = node.attrs as EmbedAttributes;

  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const config = useMemo(() => {
    switch (attrs.type) {
      case "audio": {
        return {
          Icon: AudioLinesIcon,
          description: "Enter the URL of the audio file to play.",
          placeholder: "https://example.com/audio.mp3",
          title: "Embed audio",
        };
      }
      case "video": {
        return {
          Icon: VideoIcon,
          description: "Enter the URL of the video file to play.",
          placeholder: "https://example.com/video.mp4",
          title: "Embed video",
        };
      }
      case "youtube": {
        return {
          Icon: PlayIcon,
          description: "Paste a YouTube watch, short or embed URL.",
          placeholder: "https://youtu.be/...",
          title: "Embed YouTube video",
        };
      }
      case "image": {
        return {
          Icon: ImageIcon,
          description: "Enter the URL of the image to display.",
          placeholder: "https://example.com/image.png",
          title: "Embed image",
        };
      }
      default: {
        return {
          Icon: FileIcon,
          description: "Enter the URL to embed content.",
          placeholder: "https://...",
          title: "Embed link",
        };
      }
    }
  }, [attrs.type]);

  const handleDelete = useCallback(() => {
    setOpen(false);
    deleteNode();
  }, [deleteNode]);

  const handleCancel = useCallback(() => {
    setOpen(false);
    setError(null);
    setUrl("");
  }, []);

  const handleSubmit = useCallback(
    (event: FormEvent) => {
      event.preventDefault();

      try {
        const src = urlSchema.parse(url);
        setError(null);
        setOpen(false);
        updateAttributes({ uri: src });
      } catch {
        setError("Enter a valid URL");
      }
    },
    [updateAttributes, url]
  );

  const renderMedia = (): ReactNode => {
    if (!attrs.uri) {
      return null;
    }

    switch (attrs.type) {
      case "audio": {
        return <audio className="w-full" controls src={attrs.uri} />;
      }
      case "image": {
        return <img alt="" className="w-full object-contain" src={attrs.uri} />;
      }
      case "video": {
        return (
          <video className="aspect-video w-full" controls src={attrs.uri} />
        );
      }
      case "youtube": {
        return (
          <iframe
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="aspect-video w-full"
            src={`https://www.youtube-nocookie.com/embed/${getYouTubeId(attrs.uri) ?? ""}`}
            title="YouTube video"
          />
        );
      }
      default: {
        return null;
      }
    }
  };

  const media = renderMedia();

  const linkForm = (
    <div className="w-88 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md sm:w-96">
      <div className="flex items-center gap-2 text-sm font-medium">
        <config.Icon className="size-4 text-primary" />
        <span>{config.title}</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{config.description}</p>

      <form className="mt-2 flex flex-col gap-3" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <Input
            aria-invalid={Boolean(error)}
            autoFocus
            className={cn(
              error && "border-destructive focus-visible:ring-destructive/30"
            )}
            name="value"
            onChange={(event) => {
              setUrl(event.target.value);

              if (error) {
                setError(null);
              }
            }}
            placeholder={config.placeholder}
            type="url"
            value={url}
          />

          {error ? (
            <div className="flex items-center gap-1.5 pt-0.5 text-xs text-destructive">
              <AlertCircleIcon className="size-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between pt-1">
          <Button danger onClick={handleDelete} size="default">
            Remove
          </Button>

          <div className="flex items-center gap-2">
            <Button onClick={handleCancel} size="default">
              Cancel
            </Button>

            <Button className="gap-1.5" size="default" type="submit">
              <LinkIcon className="size-3.5" />
              Embed
            </Button>
          </div>
        </div>
      </form>
    </div>
  );

  if (!editor.isEditable) {
    return media ? (
      <NodeViewWrapper
        data-node={attrs.type}
        data-type="embed"
        data-uri={attrs.uri}
      >
        <div className="overflow-hidden rounded-xl border">{media}</div>
      </NodeViewWrapper>
    ) : null;
  }

  const { Icon } = config;

  return (
    <NodeViewWrapper
      data-node={attrs.type}
      data-type={attrs.uri ? "embed" : "media-placeholder"}
      data-uri={attrs.uri}
    >
      {media ? (
        <div className="space-y-2">
          <div className="overflow-hidden rounded-xl border">{media}</div>
          <div className="flex items-center justify-end gap-2">
            <Popover
              align="start"
              onOpenChange={setOpen}
              open={open}
              sideOffset={8}
              trigger={
                <Button size="default" type="button">
                  Change link
                </Button>
              }
            >
              {linkForm}
            </Popover>
            <Button danger onClick={handleDelete} size="default" type="button">
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div className="group relative flex w-full items-center justify-between rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/15 p-3 transition-all hover:border-primary/50 hover:bg-muted/30">
          <Popover
            align="start"
            onOpenChange={setOpen}
            open={open}
            sideOffset={8}
            trigger={
              <button
                className="flex flex-1 cursor-pointer items-center gap-3 text-left outline-none"
                type="button"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground transition-all group-hover:scale-105 group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-5" />
                </div>

                <div className="flex min-w-0 flex-col">
                  <span className="text-sm font-medium text-foreground">
                    {config.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Click to enter the link
                  </span>
                </div>
              </button>
            }
          >
            {linkForm}
          </Popover>

          <Button
            danger
            className="text-muted-foreground hover:text-destructive"
            onClick={(event) => {
              event.stopPropagation();
              handleDelete();
            }}
            size="icon-sm"
            title="Cancel and remove block"
            type="button"
          >
            <XIcon className="size-4" />
          </Button>
        </div>
      )}
    </NodeViewWrapper>
  );
};
