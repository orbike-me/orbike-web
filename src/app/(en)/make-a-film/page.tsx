// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import MakeFilm from "@/components/MakeFilm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("en", "/make-a-film/");

export default function Page() {
  return <MakeFilm locale="en" />;
}
