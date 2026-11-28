import { FileTextIcon } from "lucide-react";

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "../ui/attachment";
import type { FileAttributes } from "./types";

export const FilePreview = (
  attrs: FileAttributes & { getUrl: string | undefined }
) => {
  const label = attrs.name || attrs.id || "Download file";

  if (attrs.type?.startsWith("audio/")) {
    return <audio controls src={attrs.getUrl} about={label} />;
  }

  if (attrs.type?.startsWith("image/")) {
    return (
      <img
        className="rounded-0 border-0 object-contain outline-custom!"
        alt={label}
        src={attrs.getUrl}
      />
    );
  }

  if (attrs.type?.startsWith("video/")) {
    return (
      <video
        className="aspect-video border border-[rgba(0,0,0,0.1)] dark:border-[rgba(255,255,255,0.1)]"
        about={label}
        controls
        src={attrs.getUrl}
      />
    );
  }

  return (
    <Attachment>
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>
          {attrs.getUrl ? (
            <a
              aria-label={`Download ${label}`}
              className="truncate hover:underline"
              download={attrs.name || attrs.id || undefined}
              href={attrs.getUrl}
            >
              {label}
            </a>
          ) : (
            <span className="truncate">{label}</span>
          )}
        </AttachmentTitle>
        <AttachmentDescription>
          {attrs.type} / {attrs.size}
        </AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  );
};
