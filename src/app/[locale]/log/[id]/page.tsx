// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata } from "next";
import LogEntry from "@/components/LogEntry";
import { log } from "@/content/log";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; id: string }> };
export const generateStaticParams = () => log.map((e) => ({ id: String(e.id) }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => { const { locale, id } = await params; return pageMetadata(locale, `/log/${id}/`); };

export default async function Page({ params }: Props) {
  const { locale, id } = await params;
  return <LogEntry locale={locale} id={id} />;
}
