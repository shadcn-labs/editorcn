import { LINK } from "@/constants/links";
import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";

/**
 * The brand is editorcn but the site lives on rtecn.space. The alternate names
 * tie the two together for search engines.
 */
const ALTERNATE_NAMES = ["rtecn", "rtecn.space"];

const ORGANIZATION = {
  "@type": "Organization",
  alternateName: ALTERNATE_NAMES,
  logo: `${SITE.URL}/android-chrome-512x512.png`,
  name: SITE.NAME,
  sameAs: [LINK.GITHUB, LINK.X_SHADCN_LABS],
  url: SITE.URL,
} as const;

const JsonLdScript = ({ data }: { data: Record<string, unknown> }) => (
  <script
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    type="application/ld+json"
  />
);

export const BreadcrumbJsonLd = ({
  items,
}: {
  items: { name: string; path: string }[];
}) => (
  <JsonLdScript
    data={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        item: `${SITE.URL}${item.path.startsWith(ROUTES.HOME) ? item.path : `${ROUTES.HOME}${item.path}`}`,
        name: item.name,
        position: index + 1,
      })),
    }}
  />
);

export const WebSiteJsonLd = () => (
  <JsonLdScript
    data={{
      "@context": "https://schema.org",
      "@type": "WebSite",
      alternateName: ALTERNATE_NAMES,
      description: SITE.DESCRIPTION.LONG,
      name: SITE.NAME,
      potentialAction: {
        "@type": "SearchAction",
        "query-input": "required name=search_term_string",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE.URL}/docs?q={search_term_string}`,
        },
      },
      publisher: ORGANIZATION,
      url: SITE.URL,
    }}
  />
);

export const OrganizationJsonLd = () => (
  <JsonLdScript data={{ "@context": "https://schema.org", ...ORGANIZATION }} />
);

export const BlogPostingJsonLd = ({
  author,
  date,
  description,
  path,
  title,
}: {
  author: string;
  date: string;
  description?: string;
  path: string;
  title: string;
}) => (
  <JsonLdScript
    data={{
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      author: { "@type": "Person", name: author },
      datePublished: date,
      description,
      headline: title,
      image: SITE.OG_IMAGE,
      mainEntityOfPage: `${SITE.URL}${path}`,
      publisher: ORGANIZATION,
    }}
  />
);

export const FaqPageJsonLd = ({
  faqs,
}: {
  faqs: { answer: string; question: string }[];
}) =>
  faqs.length > 0 ? (
    <JsonLdScript
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
          name: faq.question,
        })),
      }}
    />
  ) : null;

export const TechArticleJsonLd = ({
  description,
  path,
  title,
}: {
  description?: string;
  path: string;
  title: string;
}) => (
  <JsonLdScript
    data={{
      "@context": "https://schema.org",
      "@type": "TechArticle",
      author: { "@type": "Person", name: SITE.AUTHOR.NAME },
      description,
      headline: title,
      image: SITE.OG_IMAGE,
      inLanguage: "en",
      isPartOf: { "@type": "WebSite", name: SITE.NAME, url: SITE.URL },
      mainEntityOfPage: `${SITE.URL}${path}`,
      publisher: ORGANIZATION,
    }}
  />
);

export const WebApplicationJsonLd = ({
  description,
  name,
  path,
}: {
  description: string;
  name: string;
  path: string;
}) => (
  <JsonLdScript
    data={{
      "@context": "https://schema.org",
      "@type": "WebApplication",
      applicationCategory: "DeveloperApplication",
      browserRequirements: "Requires JavaScript",
      description,
      isAccessibleForFree: true,
      name,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      operatingSystem: "Any",
      publisher: ORGANIZATION,
      url: `${SITE.URL}${path}`,
    }}
  />
);

export const SoftwareApplicationJsonLd = () => (
  <JsonLdScript
    data={{
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      applicationCategory: "DeveloperApplication",
      codeRepository: LINK.GITHUB,
      description: SITE.DESCRIPTION.LONG,
      name: SITE.NAME,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      operatingSystem: "Web",
      publisher: ORGANIZATION,
      sameAs: [LINK.GITHUB],
      url: SITE.URL,
    }}
  />
);
