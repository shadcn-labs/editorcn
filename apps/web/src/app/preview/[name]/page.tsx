import type { Metadata } from "next";

import { TemplateDemo } from "@/components/template-demo";

const CARDS = new Set([
  "contract-clause",
  "email-composer",
  "support-reply",
  "task-card",
]);

interface PreviewPageProps {
  params: Promise<{ name: string }>;
}

export const generateMetadata = async ({
  params,
}: PreviewPageProps): Promise<Metadata> => {
  const { name } = await params;

  return {
    alternates: { canonical: `/preview/${name}` },
    robots: { index: false },
    title: "Template preview",
  };
};

const PreviewPage = async ({ params }: PreviewPageProps) => {
  const { name } = await params;

  if (CARDS.has(name)) {
    return (
      <main className="bg-background flex min-h-svh flex-col justify-center p-4 sm:p-8">
        <div>
          <TemplateDemo name={name} />
        </div>
      </main>
    );
  }

  return (
    <main className="h-svh">
      <div aria-hidden className="bg-background fixed inset-0 -z-10" />
      <TemplateDemo
        className="h-full max-h-none! w-full rounded-none! border-0! shadow-none!"
        name={name}
      />
    </main>
  );
};

export default PreviewPage;
