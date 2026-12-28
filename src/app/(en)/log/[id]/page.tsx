// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata } from "next";
import LogEntry from "@/components/LogEntry";
import { log } from "@/content/log";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => log.map((e) => ({ id: String(e.id) }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata("en", `/log/${(await params).id}/`);

export default async function Page({ params }: Props) {
  return <LogEntry locale="en" id={(await params).id} />;
}
