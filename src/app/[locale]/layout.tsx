// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import RootHtml from "@/components/RootHtml";
import { translations } from "@/i18n/languages";

export { viewport } from "@/lib/seo";
export const dynamicParams = false;
/** Every file in translations/ gives a full set of pages. */
export const generateStaticParams = () => translations().map(({ locale }) => ({ locale }));

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  return <RootHtml locale={(await params).locale}>{children}</RootHtml>;
}
