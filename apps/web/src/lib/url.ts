import { SITE, UTM_PARAMS } from "@/constants/site";

export const urlToName = (url: string) => url.replace(/(^\w+:|^)\/\//, "");

export const addQueryParams = (
  urlString: string,
  query: Record<string, string>
): string => {
  try {
    const url = new URL(urlString);

    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value);
    }

    return url.toString();
  } catch {
    return urlString;
  }
};

const SITE_HOST = new URL(SITE.URL).hostname;

const FILE_PATH = /\.(?:zip|json|md|txt|pdf)$/i;

export function withUtm(href: string): string;
export function withUtm(href: string | undefined): string | undefined;
export function withUtm(href: string | undefined) {
  if (!href?.startsWith("http")) {
    return href;
  }
  try {
    const url = new URL(href);
    if (url.hostname === SITE_HOST || FILE_PATH.test(url.pathname)) {
      return href;
    }
    return addQueryParams(href, UTM_PARAMS);
  } catch {
    return href;
  }
}
