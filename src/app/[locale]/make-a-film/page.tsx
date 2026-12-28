// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata } from "next";
import MakeFilm from "@/components/MakeFilm";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, "/make-a-film/");

export default async function Page({ params }: Props) {
  return <MakeFilm locale={(await params).locale} />;
}
