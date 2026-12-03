import {
  Breadcrumb,
  BreadcrumbHome,
  Breadcrumbs,
  BreadcrumbSeparator,
} from "@/components/breadcrumbs";
import { SidebarLayoutContent } from "@/components/sidebar-layout";
import { getPageContent } from "@/data/pages";
import { toLocale } from "@/lib/locales";
import { t } from "@/lib/messages";
import { localePath, OG_IMAGES } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const title = `${t(locale, "about.title")} - ${t(locale, "meta.siteTitle")}`;
  const description = t(locale, "about.description");
  const url = localePath(locale, "/about/");
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: OG_IMAGES },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = toLocale((await params).locale);
  const Content = await getPageContent(locale, "about");
  return (
    <SidebarLayoutContent
      breadcrumbs={
        <Breadcrumbs>
          <BreadcrumbHome />
          <BreadcrumbSeparator />
          <Breadcrumb>{t(locale, "about.title")}</Breadcrumb>
        </Breadcrumbs>
      }
    >
      <div className="mx-auto max-w-2xl py-10 sm:py-14">
        <div className="prose">
          <Content />
        </div>
        <a href="https://rosicrucian.dev" className="mt-12 inline-block">
          <Image
            src="/avatar.png"
            alt="Rosicrucian Developers emblem"
            width={128}
            height={128}
            className="size-32"
          />
        </a>
      </div>
    </SidebarLayoutContent>
  );
}
