import type { MetadataRoute } from "next";

import { ROUTES } from "@/constants/routes";
import { SITE } from "@/constants/site";
import { getBlogPosts } from "@/lib/blog";
import { source } from "@/lib/source";
import { TOOLS } from "@/lib/tools";

/**
 * `lastModified` is set only where the real date is known (blog post dates).
 * A build-time date on every page tells Google that `lastmod` means nothing on
 * this site, and Google ignores `changeFrequency` and `priority`, so neither
 * is set. Individual changelog entries stay out so crawling focuses on docs
 * and the blog; the changelog index still lists them.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE.URL;

  const docPages = source
    .getPages()
    .filter((page) => !page.url.startsWith(`${ROUTES.DOCS_CHANGELOG}/`))
    .map((page) => ({ url: `${baseUrl}${page.url}` }));

  const posts = getBlogPosts();
  const blogPosts = posts.map((post) => ({
    lastModified: new Date(post.data.date),
    url: `${baseUrl}${post.url}`,
  }));
  const latestPost = posts
    .map((post) => new Date(post.data.date))
    .toSorted((a, b) => b.getTime() - a.getTime())[0];

  return [
    { url: baseUrl },
    {
      ...(latestPost ? { lastModified: latestPost } : {}),
      url: `${baseUrl}${ROUTES.BLOG}`,
    },
    { url: `${baseUrl}${ROUTES.SPONSOR}` },
    { url: `${baseUrl}${ROUTES.PLAYGROUND}` },
    { url: `${baseUrl}${ROUTES.TOOLS}` },
    ...TOOLS.map((tool) => ({ url: `${baseUrl}${ROUTES.TOOLS}/${tool.slug}` })),
    ...blogPosts,
    ...docPages,
  ];
}
