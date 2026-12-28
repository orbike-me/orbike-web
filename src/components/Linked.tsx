// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { href } from "@/i18n/config";

/** Text with links written as [text](url). A link to another page of this site stays in the language of the reader. */
export default function Linked({ text, locale }: { text: string; locale: string }) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return m ? <a key={i} href={href(locale, m[2])} rel="noopener">{m[1]}</a> : part;
  });
}
