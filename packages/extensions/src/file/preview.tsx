import { FileTextIcon } from "lucide-react";

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "../ui/attachment";
import { cn } from "../ui/utils";
import type { FileAttributes } from "./types";
import { formatBytes, getMediaKind } from "./utils";

export type FilePreviewProps = Partial<FileAttributes> & {
  getUrl: string | undefined;
};

export const FilePreview = ({
  getUrl: url,
  id,
  mime,
  name,
  size,
  width,
}: FilePreviewProps) => {
  const label = name || id || "Download file";
  const kind = url ? getMediaKind(mime) : null;
  const fill = width ? "w-full" : "max-w-full";

  if (kind === "audio") {
    return (
      <audio
        aria-label={label}
        className={cn("block", fill)}
        controls
        preload="metadata"
        src={url}
      />
    );
  }

  if (kind === "image") {
    return (
      <img
        alt={label}
        className={cn("m-0! block h-auto rounded-lg", fill)}
        draggable={false}
        src={url}
      />
    );
  }

  if (kind === "video") {
    return (
      <video
        aria-label={label}
        className={cn("block aspect-video rounded-lg bg-black", fill)}
        controls
        preload="metadata"
        src={url}
      />
    );
  }

  const details = [
    mime,
    typeof size === "number" ? formatBytes(size) : null,
  ].filter(Boolean);

  return (
    <Attachment>
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>
          {url ? (
            <a
              aria-label={`Download ${label}`}
              className="truncate hover:underline"
              download={name || id || undefined}
              href={url}
            >
              {label}
            </a>
          ) : (
            <span className="truncate">{label}</span>
          )}
        </AttachmentTitle>
        {details.length > 0 ? (
          <AttachmentDescription>{details.join(" · ")}</AttachmentDescription>
        ) : null}
      </AttachmentContent>
    </Attachment>
  );
};
