// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { DEFAULT_LOCALE } from "@/i18n/config";
import { flag } from "@/i18n/flags";
import { describe, translations } from "@/i18n/languages";

export const dynamic = "force-static";
export const dynamicParams = false;
const all = () => [describe(DEFAULT_LOCALE), ...translations()];
export const generateStaticParams = () => all().map((l) => ({ file: `${l.locale}.svg` }));

/** /flags/<code>.svg: the pictogram of a language, drawn by src/i18n/flags.ts. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  return new Response(flag(all().find((l) => `${l.locale}.svg` === file)!.country), { headers: { "Content-Type": "image/svg+xml" } });
}
