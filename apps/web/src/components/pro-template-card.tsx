"use client";

import { ArrowUpRightIcon, SparklesIcon } from "lucide-react";

import { trackEvent } from "@/lib/events";
import { withUtm } from "@/lib/url";

const PRO_ORIGIN = "https://pro.rtecn.space";

/**
 * Points a free template or extension page at the matching editorcn pro
 * template or block. `path` is the page on pro.rtecn.space, for example
 * `/docs/templates/notes-workspace`.
 */
export const ProTemplateCard = ({
  children,
  path,
  title,
}: {
  children: React.ReactNode;
  path: string;
  title: string;
}) => {
  const href = withUtm(`${PRO_ORIGIN}${path}?ref=editorcn`);

  return (
    <aside className="not-prose mt-6 flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <div className="bg-primary/10 flex size-8 shrink-0 items-center justify-center rounded-md text-primary">
          <SparklesIcon className="size-4" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">
            Need the full app?{" "}
            <span className="text-muted-foreground font-normal">
              editorcn pro
            </span>
          </span>
          <p className="text-sm text-muted-foreground">{children}</p>
        </div>
      </div>
      <a
        className="inline-flex shrink-0 items-center gap-1 self-start text-sm font-medium underline underline-offset-4 sm:self-center"
        href={href}
        onClick={() =>
          trackEvent({
            name: "click_promo",
            properties: { path, placement: "docs", promo: "editorcn-pro" },
          })
        }
        rel="noopener"
        target="_blank"
      >
        {title}
        <ArrowUpRightIcon className="size-3.5" />
      </a>
    </aside>
  );
};
