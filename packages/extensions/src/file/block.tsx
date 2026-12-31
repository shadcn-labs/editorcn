import type { ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  Link,
  Maximize2,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { useToolbar } from "../core/context";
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
import { FilePreview } from "./preview";
import type {
  FileAlign,
  FileAttributes,
  FileOptions,
  UploadFile,
} from "./types";
import { fileDataAttributes, getPreviewKind, isDocumentKind } from "./utils";

const ALIGNS: {
  align: FileAlign;
  Icon: LucideIcon;
  label: ExtensionLabelKey;
}[] = [
  { Icon: AlignLeft, align: "left", label: "alignLeft" },
  { Icon: AlignCenter, align: "center", label: "alignCenter" },
  { Icon: AlignRight, align: "right", label: "alignRight" },
];

const MIN_WIDTH = { audio: 240, image: 120, pdf: 280, text: 240, video: 200 };

const getLayout = (attrs: FileAttributes, url: string | undefined) => {
  const kind = url && attrs.preview ? getPreviewKind(attrs) : null;
  return {
    kind,
    minWidth: kind ? MIN_WIDTH[kind] : 0,
    width: kind
      ? (attrs.width ?? (isDocumentKind(kind) ? "100%" : null))
      : null,
  };
};

const downloadFile = (url: string, name: string | null) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = name ?? "";
  link.rel = "noopener";
  link.target = "_blank";
  link.click();
};

interface RenameFormProps {
  initialName: string;
  onSubmit: (name: string) => void;
}

const RenameForm = ({ initialName, onSubmit }: RenameFormProps) => {
  const { labels } = useToolbar();
  const [name, setName] = useState(initialName);
  const trimmed = name.trim();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (trimmed) {
      onSubmit(trimmed);
    }
  };

  return (
    <form className="flex items-center gap-2" onSubmit={handleSubmit}>
      <Input
        aria-label={labels.fileName}
        autoFocus
        className="min-w-0 flex-1"
        onChange={(event) => setName(event.target.value)}
        onFocus={(event) => event.target.select()}
        value={name}
      />
      <Button disabled={!trimmed} type="submit">
        {labels.apply}
      </Button>
    </form>
  );
};

interface FileActionsProps {
  attrs: FileAttributes;
  canResize: boolean;
  deleteNode: () => void;
  onDuplicate: () => void;
  onReplace: () => void;
  updateAttributes: (attributes: Partial<FileAttributes>) => void;
  url: string | undefined;
}

const FileActions = ({
  attrs,
  canResize,
  deleteNode,
  onDuplicate,
  onReplace,
  updateAttributes,
  url,
}: FileActionsProps) => {
  const { labels } = useToolbar();
  const [renameOpen, setRenameOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const canPreview = Boolean(url && getPreviewKind(attrs));

  const copyLink = async () => {
    setMoreOpen(false);
    if (!url) {
      return;
    }
    try {
      await navigator.clipboard.writeText(
        new URL(url, window.location.href).href
      );
    } catch (copyError: unknown) {
      console.error(copyError);
    }
  };

  return (
    <>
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
      <Button
        disabled={!url}
        onClick={() => {
          if (url) {
            downloadFile(url, attrs.name);
          }
        }}
        size="icon-sm"
        tooltip={labels.fileDownload}
      >
        <Download />
      </Button>
      <Popover
        align="end"
        onOpenChange={setRenameOpen}
        open={renameOpen}
        trigger={
          <Button size="icon-sm" tooltip={labels.fileRename}>
            <Pencil />
          </Button>
        }
      >
        <PopoverContent className="w-72 max-w-[calc(100vw-2rem)]">
          <RenameForm
            initialName={attrs.name ?? ""}
            onSubmit={(name) => {
              setRenameOpen(false);
              updateAttributes({ name });
            }}
          />
        </PopoverContent>
      </Popover>
      <Button onClick={onReplace} size="icon-sm" tooltip={labels.fileReplace}>
        <RefreshCw />
      </Button>
      <DropdownMenu
        onOpenChange={setMoreOpen}
        open={moreOpen}
        trigger={
          <Button size="icon-sm" tooltip={labels.fileOptions}>
            <MoreHorizontal />
          </Button>
        }
      >
        <DropdownMenuContent>
          {url ? (
            <DropdownMenuItem onClick={copyLink}>
              <Link />
              {labels.fileCopyLink}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem
            onClick={() => {
              setMoreOpen(false);
              onDuplicate();
            }}
          >
            <Copy />
            {labels.duplicate}
          </DropdownMenuItem>
          {canPreview ? (
            <DropdownMenuItem
              onClick={() => {
                setMoreOpen(false);
                updateAttributes({ preview: !attrs.preview });
              }}
            >
              {attrs.preview ? <EyeOff /> : <Eye />}
              {attrs.preview ? labels.fileShowCard : labels.fileShowPreview}
            </DropdownMenuItem>
          ) : null}
          {canResize ? (
            <DropdownMenuItem
              onClick={() => {
                setMoreOpen(false);
                updateAttributes({ width: "100%" });
              }}
            >
              <Maximize2 />
              {labels.fullWidth}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            danger
            onClick={() => {
              setMoreOpen(false);
              deleteNode();
            }}
          >
            <Trash2 />
            {labels.deleteFile}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

type FileBlockProps = ReactNodeViewProps & {
  editable: boolean;
  onReplace: (file: UploadFile) => Error | null;
};

export const FileBlock = ({
  deleteNode,
  editable,
  editor,
  extension,
  getPos,
  node,
  onReplace,
  selected,
  updateAttributes,
}: FileBlockProps) => {
  const { labels } = useToolbar();
  const attrs = node.attrs as FileAttributes;
  const options = extension.options as FileOptions;
  const url = options.getUrl(attrs);
  const { kind, minWidth, width: savedWidth } = getLayout(attrs, url);
  const blockRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const resize = useBlockResize({
    blockRef,
    centered: attrs.align === "center",
    minWidth,
    onResize: (width) => updateAttributes({ width }),
  });
  const width = resize.dragWidth ?? savedWidth;
  const active = editable && selected;
  const showActions = active && resize.dragWidth === null;

  const handleReplace = (event: ChangeEvent<HTMLInputElement>) => {
    const [file] = [...(event.target.files ?? [])];
    event.target.value = "";
    if (file) {
      setError(onReplace(file)?.message ?? null);
    }
  };

  const duplicate = () => {
    const pos = getPos();
    if (typeof pos === "number") {
      editor
        .chain()
        .focus()
        .insertContentAt(pos + node.nodeSize, node.toJSON())
        .run();
    }
  };

  return (
    <>
      <NodeViewWrapper
        className={cn(
          "group/embed relative my-2 w-fit max-w-full",
          editable && "select-none",
          attrs.align === "center" && "mx-auto",
          attrs.align === "right" && "ml-auto"
        )}
        ref={blockRef}
        style={{ width: typeof width === "number" ? `${width}px` : width }}
        {...fileDataAttributes(attrs)}
      >
        <div
          className={cn(
            "rounded-xl",
            active && "ring-2 ring-primary/80",
            editable && !showActions && "pointer-events-none"
          )}
        >
          <FilePreview {...attrs} getUrl={url} width={width} />
        </div>
        {editable && kind ? (
          <BlockResizeHandles resize={resize} selected={selected} />
        ) : null}
        {active && error ? (
          <p className="mt-1 text-xs text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        {editable ? (
          <input
            accept={options.accept.join(",")}
            aria-label={labels.fileReplace}
            className="hidden"
            onChange={handleReplace}
            ref={inputRef}
            type="file"
          />
        ) : null}
      </NodeViewWrapper>

      <BlockActions
        align={attrs.align === "right" ? "right" : "left"}
        anchorRef={blockRef}
        open={showActions}
      >
        <FileActions
          attrs={attrs}
          canResize={Boolean(kind)}
          deleteNode={deleteNode}
          onDuplicate={duplicate}
          onReplace={() => inputRef.current?.click()}
          updateAttributes={updateAttributes}
          url={url}
        />
      </BlockActions>
    </>
  );
};
