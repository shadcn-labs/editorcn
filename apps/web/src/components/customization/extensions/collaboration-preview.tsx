"use client";

import dynamic from "next/dynamic";

const CollaborationPreviewClient = dynamic(
  async () => {
    const mod = await import("./collaboration-preview-client");
    return mod.CollaborationPreviewClient;
  },
  {
    loading: () => (
      <div className="min-h-48 animate-pulse rounded-lg bg-muted/60 motion-reduce:animate-none" />
    ),
    ssr: false,
  }
);

export const CollaborationPreview = ({
  editor,
}: {
  editor?: "toolbar" | "block";
}) => (
  <div className="my-6">
    <CollaborationPreviewClient editor={editor} />
  </div>
);
