// WHAT A SEARCH RESULT SAYS ABOUT A PAGE (3 December 2026), after
// ../botatoolbox/src/lib/seo.ts.
//
// Until now a lesson page carried no description and no canonical URL:
// 95 of the site's 102 pages, and the ones people come for. Each now
// names its lesson, its section and Paul Foster Case, and gives the
// lesson's own opening lines, which are what tells a reader it is the
// one they were looking for.
//
// English only: German is built but unreleased (src/lib/locales.ts), and
// noindex until it is ([locale]/layout.tsx).

import fs from "node:fs";

import { lessonSourceFile } from "@/data/curriculum";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locales";

/** Google shows about 155–160 characters of a description. */
const MAX = 158;

/**
 * A description from its parts: blanks dropped, joined with a space,
 * whitespace and Markdown flattened, and cut at a word with an ellipsis
 * when it runs past what a result shows.
 */
export function describe(
  ...parts: ReadonlyArray<string | false | null | undefined>
): string {
  const text = parts
    .filter(Boolean)
    .join(" ")
    .replace(/\[\^[^\]]*\]/g, "") // footnote marks
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links: their text
    .replace(/[*_`]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= MAX) return text;
  const cut = text.slice(0, MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.—–-]+$/, "")}…`;
}

/**
 * A lesson's first paragraph of its own text, read from its English
 * source: headings, epigraphs (blockquotes), figures and MDX markup are
 * passed over, so "The Life-Power" opens with "WE LIVE in an electric
 * universe…" rather than its Korzybski epigraph.
 */
export function lessonOpening(sectionId: string, lessonId: string): string {
  const file = lessonSourceFile(DEFAULT_LOCALE, sectionId, lessonId);
  if (!fs.existsSync(file)) return "";
  return (
    fs
      .readFileSync(file, "utf8")
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !/^(#|>|<|!\[|import |export |\||-{3,}|\{)/.test(p)) ??
    ""
  );
}

/** A path under a locale: English at the root, others under /<locale>. */
export function localePath(locale: Locale, path: string): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}

/**
 * The card image of a shared link, the site's one
 * (src/app/opengraph-image.png). Named because a page that sets its own
 * `openGraph` loses the image Next adds from that file: the page's
 * object replaces the inherited one whole.
 */
export const OG_IMAGES = [
  { url: "/opengraph-image.png", width: 1200, height: 630, type: "image/png" },
];
