import { PageTransition } from "@/components/page-transition";
import { Playground } from "@/components/playground";
import { ROUTES } from "@/constants/routes";
import { BreadcrumbJsonLd } from "@/seo/json-ld";
import { createPageMetadata } from "@/seo/metadata";

const DESCRIPTION =
  "Build your own editorcn theme. Start from a preset, then tune the accent, radius, spacing, neutral tint and every color, preview it on any editor or template, and install it with the shadcn CLI or copy the CSS.";

export const metadata = createPageMetadata({
  description: DESCRIPTION,
  path: ROUTES.PLAYGROUND,
  title: "Theme Playground",
});

export default function PlaygroundPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: ROUTES.HOME },
          { name: "Playground", path: ROUTES.PLAYGROUND },
        ]}
      />
      <PageTransition>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="h-(--top-spacing) shrink-0" />
          <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-1 flex-col gap-8 px-4 py-8 lg:py-12">
            <header className="flex flex-col gap-2">
              <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Theme playground
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-balance text-muted-foreground">
                {DESCRIPTION}
              </p>
            </header>
            <div className="mb-24">
              <Playground />
            </div>
          </div>
        </div>
      </PageTransition>
    </>
  );
}
