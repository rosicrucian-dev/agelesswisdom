// What a search engine is told about each page, checked from the source
// (3 December 2026), after ../botatoolbox/test/seo.test.ts: every page
// declares its canonical URL, so that an address with a query string, or
// one reached without its trailing slash, names the one page it is.
//
//   npm test

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const appDir = join(process.cwd(), "src/app/[locale]");

function pages(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return pages(full);
    return entry.name === "page.tsx" ? [full] : [];
  });
}

test("every page declares a canonical URL", () => {
  const all = pages(appDir);
  assert.ok(all.length >= 4, "found too few pages: has the app moved?");
  const missing = all
    .filter((file) => !/canonical:/.test(readFileSync(file, "utf8")))
    .map((file) => relative(appDir, file));
  assert.deepEqual(
    missing,
    [],
    "give generateMetadata `alternates: { canonical: … }`",
  );
});
