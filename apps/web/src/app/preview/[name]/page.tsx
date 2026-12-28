import type { Metadata } from "next";

import { TemplateDemo } from "@/components/template-demo";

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

  return (
    <main className="bg-background h-svh">
      <TemplateDemo
        className="h-full max-h-none! w-full rounded-none! border-0! shadow-none!"
        name={name}
      />
    </main>
  );
};

export default PreviewPage;
