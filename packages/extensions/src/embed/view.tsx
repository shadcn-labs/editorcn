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
import type { FormEvent } from "react";
import { z } from "zod";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Popover } from "../ui/popover";
import { cn } from "../ui/utils";
import type { EmbedAttributes } from "./types";

const urlSchema = z.string().trim().url("Enter a valid URL");

export const EmbedView = ({
  node,
  getPos,
  editor,
  updateAttributes,
  deleteNode,
}: ReactNodeViewProps) => {
  const attrs = node.attrs as EmbedAttributes;

  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const replace = useCallback(
    (src: string) => {
      const pos = getPos();

      if (typeof pos !== "number") {
        return;
      }

      updateAttributes({ uri: src });

      editor
        .chain()
        .focus()
        .insertContentAt(
          { from: pos, to: pos + node.nodeSize },
          { attrs: { uri: src }, type: "embed" }
        )
        .run();
    },
    [editor, getPos, node.nodeSize, updateAttributes]
  );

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
          description: "Enter the URL of the video file.",
          placeholder: "https://example.com/video.mp4",
          title: "Embed video",
        };
      }
      case "youtube": {
        return {
          Icon: PlayIcon,
          description: "Enter the YouTube video link.",
          placeholder: "https://www.youtube.com/watch?v=...",
          title: "Embed YouTube",
        };
      }
      case "image": {
        return {
          Icon: ImageIcon,
          description: "Enter the URL of the image on the web.",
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

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();

      const result = urlSchema.safeParse(url);

      if (!result.success) {
        setError(result.error.issues[0]?.message ?? "Invalid URL");

        return;
      }

      setError(null);
      setOpen(false);
      replace(result.data);
    },
    [replace, url]
  );

  const handleCancel = useCallback(() => {
    setOpen(false);
    setError(null);
    setUrl("");
  }, []);

  const handleDelete = useCallback(() => {
    setOpen(false);
    deleteNode();
  }, [deleteNode]);

  if (!editor.isEditable) {
    return null;
  }

  const { Icon } = config;

  return (
    <NodeViewWrapper
      data-type="media-placeholder"
      data-node={attrs.type}
      data-uri={attrs.uri}
    >
      <div className="group relative flex w-full items-center justify-between rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/15 p-3 transition-all hover:border-primary/50 hover:bg-muted/30">
        <Popover
          align="start"
          onOpenChange={setOpen}
          open={open}
          sideOffset={8}
          trigger={
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center gap-3 text-left outline-none"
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
          <div className="w-88 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md sm:w-96">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Icon className="size-4 text-primary" />
              <span>{config.title}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {config.description}
            </p>

            <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-3">
              <div className="space-y-1">
                <Input
                  type="url"
                  name="value"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);

                    if (error) {
                      setError(null);
                    }
                  }}
                  placeholder={config.placeholder}
                  autoFocus
                  className={cn(
                    error &&
                      "border-destructive focus-visible:ring-destructive/30"
                  )}
                  aria-invalid={Boolean(error)}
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

                  <Button type="submit" className="gap-1.5" size="default">
                    <LinkIcon className="size-3.5" />
                    Embed
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </Popover>

        <Button
          danger
          className="text-muted-foreground hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete();
          }}
          size="icon-sm"
          title="Cancel and remove block"
        >
          <XIcon className="size-4" />
        </Button>
      </div>
    </NodeViewWrapper>
  );
};
