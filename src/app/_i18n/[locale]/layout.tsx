// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata } from "next";
import RootHtml from "@/components/RootHtml";
import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config";
import { buildMetadata } from "@/lib/seo";

export { viewport } from "@/lib/seo";
export const dynamicParams = false;
type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return LOCALES.filter((l) => l.code !== DEFAULT_LOCALE).map((l) => ({ locale: l.code }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return buildMetadata((await params).locale);
}

export default async function LocaleLayout({ children, params }: Props & { children: React.ReactNode }) {
  return <RootHtml locale={(await params).locale}>{children}</RootHtml>;
}
