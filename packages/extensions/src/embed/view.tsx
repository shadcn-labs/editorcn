"use client";

import type { ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  AudioLines,
  Copy,
  Image as ImageIcon,
  Link,
  Maximize2,
  MoreHorizontal,
  Play,
  Trash2,
  Video,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import type { FormEvent } from "react";

import { useToolbar } from "../core/context";
import { useEditable } from "../core/editor-state";
import type { ExtensionLabelKey } from "../core/labels";
import { BlockActions } from "../ui/block-actions";
import { BlockResizeHandles, useBlockResize } from "../ui/block-resize";
import { Button } from "../ui/button";
import { DropdownMenuContent } from "../ui/dropdown-content";
import { DropdownMenuItem } from "../ui/dropdown-item";
import { DropdownMenu } from "../ui/dropdown-menu";
import { DropdownMenuSeparator } from "../ui/dropdown-separator";
import { Input } from "../ui/input";
import { Popover } from "../ui/popover";
import { PopoverContent } from "../ui/popover-content";
import { Separator } from "../ui/separator";
import { cn } from "../ui/utils";
import type { EmbedAlign, EmbedAttributes, EmbedKind } from "./types";
import { detectEmbedKind, getYouTubeId, parseEmbedUrl } from "./utils";

interface KindConfig {
  Icon: LucideIcon;
  label: ExtensionLabelKey;
  placeholder: ExtensionLabelKey;
}

const KINDS: Record<EmbedKind, KindConfig> = {
  audio: {
    Icon: AudioLines,
    label: "embedAudio",
    placeholder: "embedAudioPlaceholder",
  },
  image: { Icon: ImageIcon, label: "image", placeholder: "imagePlaceholder" },
  video: {
    Icon: Video,
    label: "embedVideo",
    placeholder: "embedVideoPlaceholder",
  },
  youtube: {
    Icon: Play,
    label: "embedYouTube",
    placeholder: "embedYouTubePlaceholder",
  },
};

const KIND_ORDER = Object.keys(KINDS) as EmbedKind[];

const ALIGNS: {
  align: EmbedAlign;
  Icon: LucideIcon;
  label: ExtensionLabelKey;
}[] = [
  { Icon: AlignLeft, align: "left", label: "alignLeft" },
  { Icon: AlignCenter, align: "center", label: "alignCenter" },
  { Icon: AlignRight, align: "right", label: "alignRight" },
];

const MIN_WIDTH: Record<EmbedKind, number> = {
  audio: 240,
  image: 120,
  video: 200,
  youtube: 200,
};

interface EmbedFormProps {
  initialKind: EmbedKind;
  initialUrl?: string;
  onKindChange?: (kind: EmbedKind) => void;
  onSubmit: (uri: string, kind: EmbedKind) => void;
}

const EmbedForm = ({
  initialKind,
  initialUrl = "",
  onKindChange,
  onSubmit,
}: EmbedFormProps) => {
  const { labels } = useToolbar();
  const [kind, setKind] = useState(initialKind);
  const [url, setUrl] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const uri = parseEmbedUrl(url);
    if (!uri) {
      setError(labels.invalidEmbedUrl);
      return;
    }
    const resolved = detectEmbedKind(uri) ?? kind;
    if (resolved === "youtube" && !getYouTubeId(uri)) {
      setError(labels.invalidYouTubeUrl);
      return;
    }
    onSubmit(uri, resolved);
  };

  return (
    <form
      className="ext-embed-form grid ec-ext-embed-form"
      onSubmit={handleSubmit}
    >
      <div className="ext-embed-kinds grid grid-cols-4 ec-ext-embed-kinds">
        {KIND_ORDER.map((value) => {
          const { Icon, label } = KINDS[value];
          return (
            <Button
              active={value === kind}
              className="ext-embed-kind min-w-0 ec-ext-embed-kind"
              key={value}
              onClick={() => {
                setKind(value);
                onKindChange?.(value);
                setError(null);
              }}
            >
              <Icon />
              {labels[label]}
            </Button>
          );
        })}
      </div>
      <Input
        aria-invalid={error ? true : undefined}
        autoFocus
        className="ext-embed-input ec-ext-embed-input"
        onChange={(event) => {
          setUrl(event.target.value);
          setError(null);
        }}
        placeholder={labels.embedUrlPlaceholder}
        type="url"
        value={url}
      />
      {error ? (
        <p className="ext-embed-error ec-ext-embed-error">{error}</p>
      ) : null}
      <Button className="ext-embed-submit ec-ext-embed-submit" type="submit">
        {labels.embed}
      </Button>
      <p className="ext-embed-hint ec-ext-embed-hint">{labels.embedHint}</p>
    </form>
  );
};

interface EmbedMediaProps {
  interactive: boolean;
  kind: EmbedKind;
  uri: string;
}

const EmbedMedia = ({ interactive, kind, uri }: EmbedMediaProps) => {
  const media = cn(
    "ext-embed-media block w-full",
    !interactive && "pointer-events-none"
  );

  switch (kind) {
    case "audio": {
      return <audio className={media} controls preload="metadata" src={uri} />;
    }
    case "image": {
      return (
        <img
          alt=""
          className={cn(media, "h-auto")}
          draggable={false}
          src={uri}
        />
      );
    }
    case "video": {
      return (
        <video
          className={cn(media, "aspect-video bg-black")}
          controls
          preload="metadata"
          src={uri}
        />
      );
    }
    default: {
      const videoId = getYouTubeId(uri);
      if (!videoId) {
        return null;
      }
      return (
        <iframe
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className={cn(media, "aspect-video border-0")}
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title="YouTube video"
        />
      );
    }
  }
};

const resolveKind = (value: unknown): EmbedKind =>
  typeof value === "string" && value in KINDS
    ? (value as EmbedKind)
    : "youtube";

const dataAttributes = (attrs: EmbedAttributes, kind: EmbedKind) => ({
  "data-align": attrs.align,
  "data-node": kind,
  "data-type": "embed",
  "data-uri": attrs.uri ?? undefined,
});

const EmbedPlaceholder = ({
  node,
  selected,
  updateAttributes,
}: ReactNodeViewProps) => {
  const { labels } = useToolbar();
  const attrs = node.attrs as EmbedAttributes;
  const kind = resolveKind(attrs.node);
  const [formOpen, setFormOpen] = useState(false);
  const { Icon, placeholder } = KINDS[kind];

  return (
    <NodeViewWrapper
      className="ext-embed-placeholder ec-ext-embed-placeholder select-none"
      {...dataAttributes(attrs, kind)}
    >
      <Popover
        align="start"
        onOpenChange={setFormOpen}
        open={formOpen}
        trigger={
          <button
            aria-label={labels[placeholder]}
            className={cn(
              "ext-embed-trigger block w-full ec-ext-embed-trigger cursor-pointer text-left focus-visible:outline-none",
              selected &&
                "ext-embed-trigger--selected ec-ext-embed-trigger-selected"
            )}
            type="button"
          >
            <span className="ext-embed-trigger-panel flex ec-ext-embed-trigger-panel items-center">
              <span className="ext-embed-tile grid shrink-0 ec-ext-embed-tile place-items-center">
                <Icon />
              </span>
              <span className="ext-embed-trigger-text grid min-w-0 ec-ext-embed-trigger-text">
                <span className="ext-embed-trigger-title ec-ext-embed-trigger-title">
                  {labels[placeholder]}
                </span>
                <span className="ext-embed-trigger-description ec-ext-embed-trigger-description">
                  {labels.embedPlaceholderHint}
                </span>
              </span>
            </span>
          </button>
        }
      >
        <PopoverContent className="ext-embed-popover ec-ext-embed-popover">
          <EmbedForm
            initialKind={kind}
            onKindChange={(next) => updateAttributes({ node: next })}
            onSubmit={(uri, next) => {
              setFormOpen(false);
              updateAttributes({ node: next, uri });
            }}
          />
        </PopoverContent>
      </Popover>
    </NodeViewWrapper>
  );
};

type EmbedViewProps = ReactNodeViewProps & { editable: boolean };

const EmbedBlock = ({
  deleteNode,
  editable,
  editor,
  getPos,
  node,
  selected,
  updateAttributes,
}: EmbedViewProps) => {
  const { labels } = useToolbar();
  const attrs = node.attrs as EmbedAttributes;
  const kind = resolveKind(attrs.node);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const resize = useBlockResize({
    blockRef: wrapperRef,
    centered: attrs.align === "center",
    minWidth: MIN_WIDTH[kind],
    onResize: (next) => updateAttributes({ width: next }),
  });
  const { dragWidth } = resize;
  const [formOpen, setFormOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const showActions =
    editable && selected && Boolean(attrs.uri) && dragWidth === null;

  const submit = (uri: string, next: EmbedKind) => {
    setFormOpen(false);
    updateAttributes({ node: next, uri });
  };

  const duplicate = () => {
    const pos = getPos();
    if (typeof pos !== "number") {
      return;
    }
    setMoreOpen(false);
    editor
      .chain()
      .focus()
      .insertContentAt(pos + node.nodeSize, node.toJSON())
      .run();
  };

  const width = dragWidth ?? attrs.width;

  return (
    <>
      <NodeViewWrapper
        className={cn(
          "ext-embed group/embed relative max-w-full ec-ext-embed select-none",
          attrs.align === "left" && "mr-auto",
          attrs.align === "right" && "ml-auto",
          attrs.align === "center" && "mx-auto"
        )}
        ref={wrapperRef}
        style={{ width: typeof width === "number" ? `${width}px` : width }}
        {...dataAttributes(attrs, kind)}
      >
        <div
          className={cn(
            "ext-embed-frame ec-ext-embed-frame",
            editable &&
              selected &&
              "ext-embed-frame--selected ec-ext-embed-frame-selected"
          )}
        >
          <div className="ext-embed-panel overflow-hidden ec-ext-embed-panel">
            <EmbedMedia
              interactive={!editable || (selected && dragWidth === null)}
              kind={kind}
              uri={attrs.uri ?? ""}
            />
          </div>
        </div>
        {editable ? (
          <BlockResizeHandles resize={resize} selected={selected} />
        ) : null}
      </NodeViewWrapper>

      <BlockActions anchorRef={wrapperRef} open={showActions}>
        {ALIGNS.map(({ Icon, align, label }) => (
          <Button
            active={attrs.align === align}
            key={align}
            onClick={() => updateAttributes({ align })}
            size="icon-sm"
            tooltip={labels[label]}
          >
            <Icon />
          </Button>
        ))}
        <Separator orientation="vertical" />
        <Popover
          align="end"
          onOpenChange={setFormOpen}
          open={formOpen}
          trigger={
            <Button size="icon-sm" tooltip={labels.replaceLink}>
              <Link />
            </Button>
          }
        >
          <PopoverContent className="ext-embed-popover ec-ext-embed-popover">
            <EmbedForm
              initialKind={kind}
              initialUrl={attrs.uri ?? undefined}
              onSubmit={submit}
            />
          </PopoverContent>
        </Popover>
        <DropdownMenu
          onOpenChange={setMoreOpen}
          open={moreOpen}
          trigger={
            <Button size="icon-sm" tooltip={labels.embedOptions}>
              <MoreHorizontal />
            </Button>
          }
        >
          <DropdownMenuContent>
            <DropdownMenuItem onClick={duplicate}>
              <Copy />
              {labels.duplicate}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setMoreOpen(false);
                updateAttributes({ width: "100%" });
              }}
            >
              <Maximize2 />
              {labels.fullWidth}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              danger
              onClick={() => {
                setMoreOpen(false);
                deleteNode();
              }}
            >
              <Trash2 />
              {labels.deleteEmbed}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </BlockActions>
    </>
  );
};

const hasMedia = ({ node, uri }: EmbedAttributes) =>
  Boolean(uri) && (node !== "youtube" || Boolean(getYouTubeId(uri ?? "")));

export const EmbedView = (props: ReactNodeViewProps) => {
  const { deleteNode, editor, updateAttributes } = props;
  const editable = useEditable(editor);
  const guarded = {
    ...props,
    deleteNode: () => {
      if (editor.isEditable) {
        deleteNode();
      }
    },
    editable,
    updateAttributes: (attributes: Record<string, unknown>) => {
      if (editor.isEditable) {
        updateAttributes(attributes);
      }
    },
  };
  if (hasMedia(props.node.attrs as EmbedAttributes)) {
    return <EmbedBlock {...guarded} />;
  }
  return editable ? <EmbedPlaceholder {...guarded} /> : null;
};
