import type { Node } from "@tiptap/pm/model";

import { cn } from "../ui/utils";
import { FilePreview } from "./preview";
import type { FileAttributes, FileOptions } from "./types";
import { getFileLayout, safeFileUrl } from "./utils";

export interface FileStaticProps {
  getUrl: FileOptions["getUrl"];
  node: Node;
}

export const FileStatic = ({ getUrl, node }: FileStaticProps) => {
  const attrs = node.attrs as FileAttributes;
  if (!attrs.id) {
    return null;
  }
  const url = safeFileUrl(getUrl(attrs));
  const { width } = getFileLayout(attrs, url);

  return (
    <div
      className={cn(
        "my-2 w-fit max-w-full",
        attrs.align === "center" && "mx-auto",
        attrs.align === "right" && "ml-auto"
      )}
      style={{ width: width ?? undefined }}
    >
      <FilePreview {...attrs} getUrl={url} width={width} />
    </div>
  );
};
