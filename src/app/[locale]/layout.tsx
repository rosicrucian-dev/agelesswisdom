import { LocaleProvider } from "@/components/locale-provider";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";
import {
  DEFAULT_LOCALE,
  LOCALE_PREF_KEY,
  LOCALES,
  RELEASED_LOCALES,
  toLocale,
  TRANSLATION_LOCALES,
  UNRELEASED_LOCALES,
} from "@/lib/locales";
import { BASE_PATH } from "@/lib/site";
import { clsx } from "clsx";
import type { Metadata } from "next";
import localFont from "next/font/local";
import type React from "react";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// AN UNRELEASED LOCALE IS NOINDEX (3 December 2026), as botatoolbox's.
// It is built and served for a translator to preview, so a crawler can
// reach it too, and until a translation lands every page of it is the
// English lesson again under /de/, marked German: a duplicate of the
// whole site in the wrong language. Releasing the locale lifts this.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  return UNRELEASED_LOCALES.includes(locale)
    ? { robots: { index: false, follow: true } }
    : {};
}

// Static export: only the locales above exist. Without this, dev would
// render any first segment (/fr/) as a page with a bogus locale param
// instead of 404ing like the exported site does.
export const dynamicParams = false;

const InterVariable = localFont({
  variable: "--font-inter",
  src: [
    { path: "../InterVariable.woff2", style: "normal" },
    { path: "../InterVariable-Italic.woff2", style: "italic" },
  ],
});

// Literata (TypeTogether, OFL) — Google Play Books' reading serif, used for the
// lesson reading column (see `.prose` in typography.css). Full variable font
// with optical sizing; weight axis 200–900.
const Literata = localFont({
  variable: "--font-literata",
  src: [
    { path: "../Literata.woff2", style: "normal", weight: "200 900" },
    { path: "../Literata-Italic.woff2", style: "italic", weight: "200 900" },
  ],
});

// The lessons' signs that Inter and Literata lack: the planets, the
// zodiac, the alchemical signs of the elements, the Hexagram and
// Pentagram. Cut from Noto (OFL) by scripts/gen-symbols-font.py and set
// behind both families (globals.css), so a sign comes from here and not
// from the reader's system, where it could be an emoji or an empty box.
// Not preloaded: a browser fetches it (7 KB) only on a page that uses one.
const Symbols = localFont({
  variable: "--font-symbols",
  src: [{ path: "../Symbols.woff2", style: "normal", weight: "100 900" }],
  preload: false,
  adjustFontFallback: false,
});

// Pre-hydration language bounce (ported from ../botatoolbox), emitted
// only into English pages and only acting on the home page: an
// installed home-screen app relaunches at start_url, and a brand-new
// visitor with a translated-locale browser lands there too — both get
// sent to their locale's home before first paint. Deep links never
// bounce; an explicit switcher pick writes LOCALE_PREF_KEY, which this
// reads first. Only RELEASED locales participate, so nothing is
// emitted while translations are dark-launched.
const BOUNCE_LOCALES = TRANSLATION_LOCALES.filter((l) =>
  RELEASED_LOCALES.includes(l),
);

const bounceScript = `try {
  if (location.pathname === "${BASE_PATH}/") {
    var locales = ${JSON.stringify(BOUNCE_LOCALES)};
    var s = localStorage.getItem(${JSON.stringify(LOCALE_PREF_KEY)});
    var target = locales.indexOf(s) !== -1
      ? s
      : !s
        ? (navigator.languages || [navigator.language])
            .map(function (l) { return String(l).split("-")[0]; })
            .filter(function (l) { return locales.indexOf(l) !== -1; })[0]
        : null;
  if (target) {
      if (!s) localStorage.setItem(${JSON.stringify(LOCALE_PREF_KEY)}, target);
      location.replace("${BASE_PATH}/" + target + "/");
    }
  }
} catch (e) {}`;

// Cloudflare Web Analytics. The site is DNS-only on Cloudflare — GitHub
// Pages answers every request directly — so the zone's Web Traffic tab
// sees nothing and this beacon is the only page-level measurement there
// is. Production-only, so `next dev` never reports. The token is public
// by design: it ships in the HTML of every page.
const CF_BEACON_TOKEN = "d40a37f0b6234a7e8dcf678b73b59ed8";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = toLocale((await params).locale);
  return (
    <html
      lang={locale}
      className={clsx(
        InterVariable.variable,
        Literata.variable,
        Symbols.variable,
        "scroll-pt-16 font-sans antialiased dark:bg-gray-950",
      )}
    >
      <body>
        {locale === DEFAULT_LOCALE && BOUNCE_LOCALES.length > 0 && (
          <script dangerouslySetInnerHTML={{ __html: bounceScript }} />
        )}
        <LocaleProvider locale={locale}>
          <div className="isolate">{children}</div>
        </LocaleProvider>
        <ServiceWorkerRegistration />
        {process.env.NODE_ENV === "production" && (
          <script
            type="module"
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
          />
        )}
      </body>
    </html>
  );
}
