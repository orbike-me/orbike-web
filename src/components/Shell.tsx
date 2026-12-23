// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { getDict } from "@/content";
import { CHANNELS, DESIGNER } from "@/content/links";
import { make } from "@/content/make";
import { LOCALES, localePath } from "@/i18n/config";
import Menu from "./Menu";

const SECTIONS = ["lab", "how", "versions", "films", "photos", "app", "reports"] as const;
const languageLinks = (locale: string) => LOCALES.length > 1 && LOCALES.map((l) => (
  <a key={l.code} href={localePath(l.code)} hrefLang={l.code} lang={l.code} aria-current={l.code === locale ? "page" : undefined}>{l.name}</a>
));

/** Header shared by all pages. */
export function Header({ locale, page }: { locale: string; page?: "get-involved" }) {
  const t = getDict(locale), languages = languageLinks(locale);
  const links = (
    <>
      {SECTIONS.map((id) => <a key={id} href={`${localePath(locale)}#${id}`}>{t.nav[id]}</a>)}
      <a href="/get-involved/" aria-current={page ? "page" : undefined}>{t.nav.join}</a>
    </>
  );
  return (
    <header className="top">
      <a className="mark" href={localePath(locale)}><img src="/logo.svg" alt="Orbike" width={152} height={30} /></a>
      <nav className="wide" aria-label="Orbike">{links}</nav>
      {languages && <nav className="langs" aria-label={t.language}>{languages}</nav>}
      <Menu>{links}</Menu>
    </header>
  );
}

/** Footer shared by all pages. */
export function Footer({ locale }: { locale: string }) {
  const t = getDict(locale);
  return (
    <footer>
      <span className="mark"><img src="/logo.svg" alt="Orbike" width={152} height={30} /></span>
      <div className="about">
        <p>{t.footer.status}</p>
        <p>{t.footer.designedBy} <a href={DESIGNER.url} rel="noopener">{DESIGNER.name}</a>. {t.footer.ai}</p>
      </div>
      <nav aria-label="Links"><a href="/make-a-film/">{make.invite.button}</a>{CHANNELS.map((c) => <a key={c.url} href={c.url} rel="noopener">{c.name}</a>)}{languageLinks(locale)}</nav>
    </footer>
  );
}
