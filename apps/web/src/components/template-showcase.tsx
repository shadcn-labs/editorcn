import { ComponentCode } from "@/components/component-code";
import { TemplateTabs } from "@/components/template-demo";
import type { TemplateName } from "@/components/template-demo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { highlightCode } from "@/lib/highlight-code";

import collaborativeNotesItem from "../../public/r/collaborative-notes.json";
import commentBoxItem from "../../public/r/comment-box.json";
import contractClauseItem from "../../public/r/contract-clause.json";
import emailComposerItem from "../../public/r/email-composer.json";
import fullBlockEditorItem from "../../public/r/full-block-editor.json";
import fullEditorItem from "../../public/r/full-editor.json";
import notePageItem from "../../public/r/note-page.json";
import richTextFieldItem from "../../public/r/rich-text-field.json";
import simpleDocumentEditorItem from "../../public/r/simple-document-editor.json";
import supportReplyItem from "../../public/r/support-reply.json";
import taskCardItem from "../../public/r/task-card.json";

const ITEMS = {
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
} satisfies Record<TemplateName, unknown>;

export const RegistryCode = async ({
  files,
}: {
  files: { content: string; path: string }[];
}) => {
  const highlighted = await Promise.all(
    files.map(async (file) => {
      const language = file.path.endsWith(".tsx") ? "tsx" : "ts";
      return {
        ...file,
        highlighted: await highlightCode(file.content, language),
        language,
      };
    })
  );

  return (
    <Tabs defaultValue={highlighted[0].path}>
      <TabsList className="h-auto flex-wrap justify-start">
        {highlighted.map((file) => (
          <TabsTrigger
            key={file.path}
            className="flex-none font-mono text-xs"
            value={file.path}
          >
            {file.path.split("/").pop()}
          </TabsTrigger>
        ))}
      </TabsList>
      {highlighted.map((file) => (
        <TabsContent key={file.path} className="pt-2" value={file.path}>
          <ComponentCode
            className="mx-0 mt-0 md:mx-0 [&>figcaption]:pr-12 [&>pre]:max-h-[32rem]"
            code={file.content}
            highlightedCode={file.highlighted}
            language={file.language}
            title={file.path}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
};

export const TemplateShowcase = ({ name }: { name: TemplateName }) => (
  <TemplateTabs code={<RegistryCode files={ITEMS[name].files} />} name={name} />
);
