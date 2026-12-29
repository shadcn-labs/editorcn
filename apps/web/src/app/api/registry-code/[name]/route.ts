import type { RegistryCodeFile } from "@/components/registry-code";
import type { TemplateName } from "@/components/template-demo";
import { highlightCode } from "@/lib/highlight-code";

import collaborativeNotesItem from "../../../../../public/r/collaborative-notes.json";
import commentBoxItem from "../../../../../public/r/comment-box.json";
import contractClauseItem from "../../../../../public/r/contract-clause.json";
import emailComposerItem from "../../../../../public/r/email-composer.json";
import fullBlockEditorItem from "../../../../../public/r/full-block-editor.json";
import fullEditorItem from "../../../../../public/r/full-editor.json";
import notePageItem from "../../../../../public/r/note-page.json";
import richTextFieldItem from "../../../../../public/r/rich-text-field.json";
import simpleDocumentEditorItem from "../../../../../public/r/simple-document-editor.json";
import supportReplyItem from "../../../../../public/r/support-reply.json";
import taskCardItem from "../../../../../public/r/task-card.json";

const ITEMS: Record<
  TemplateName,
  { files: { content: string; path: string }[] }
> = {
  "collaborative-notes": collaborativeNotesItem,
  "comment-box": commentBoxItem,
  "contract-clause": contractClauseItem,
  "email-composer": emailComposerItem,
  "full-block-editor": fullBlockEditorItem,
  "full-editor": fullEditorItem,
  "note-page": notePageItem,
  "rich-text-field": richTextFieldItem,
  "simple-document-editor": simpleDocumentEditorItem,
  "support-reply": supportReplyItem,
  "task-card": taskCardItem,
};

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  Object.keys(ITEMS).map((name) => ({ name }));

export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ name: string }> }
) => {
  const { name } = await params;
  const { files } = ITEMS[name as TemplateName];

  return Response.json(
    await Promise.all(
      files.map(async ({ content, path }): Promise<RegistryCodeFile> => {
        const language = path.endsWith(".tsx") ? "tsx" : "ts";
        return {
          content,
          highlighted: await highlightCode(content, language),
          language,
          path,
        };
      })
    )
  );
};
