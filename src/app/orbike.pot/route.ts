// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { english } from "@/content";
import { template } from "@/i18n/template";

export const dynamic = "force-static";
/** /orbike.pot: all texts of the site, ready to translate. The same file as translations/orbike.pot. */
export const GET = () => new Response(template(english), { headers: { "Content-Type": "text/x-gettext-translation-template" } });
