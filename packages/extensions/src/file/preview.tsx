import { FileTextIcon } from "lucide-react";

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "../ui/attachment";
import { cn } from "../ui/utils";
import { DocumentPreview } from "./document-preview";
import type { FileAttributes } from "./types";
import { getFileDetails, getPreviewKind, safeFileUrl } from "./utils";

export type FilePreviewProps = Partial<FileAttributes> & {
  getUrl: string | undefined;
};

type FileCardProps = Pick<
  FilePreviewProps,
  "getUrl" | "id" | "mime" | "name" | "size"
> & { label: string };

const FileCard = ({
  getUrl: url,
  id,
  label,
  mime,
  name,
  size,
}: FileCardProps) => {
  const details = getFileDetails({ mime, size });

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
        {details ? (
          <AttachmentDescription>{details}</AttachmentDescription>
        ) : null}
      </AttachmentContent>
    </Attachment>
  );
};

export const FilePreview = ({
  getUrl,
  id,
  mime,
  name,
  preview = true,
  size,
  width,
}: FilePreviewProps) => {
  const url = safeFileUrl(getUrl);
  const label = name || id || "Download file";
  const kind = url && preview ? getPreviewKind({ mime, name }) : null;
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

  const card = (
    <FileCard
      getUrl={url}
      id={id}
      label={label}
      mime={mime}
      name={name}
      size={size}
    />
  );

  if (url && (kind === "pdf" || kind === "text")) {
    return (
      <DocumentPreview
        fallback={card}
        key={`${kind}:${url}`}
        kind={kind}
        label={label}
        size={size}
        url={url}
      />
    );
  }

  return card;
};
