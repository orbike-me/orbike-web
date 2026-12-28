// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { getContent, language, menuLanguages } from "@/content";
import { CHANNELS, DESIGNER } from "@/content/links";
import { DEFAULT_LOCALE, editTranslation, href } from "@/i18n/config";
import Menu from "./Menu";

const SECTIONS = ["lab", "how", "versions", "films", "photos", "app", "reports"] as const;

/** Header shared by all pages. path is the address of the page in English, for the links to its other languages. */
export function Header({ locale, path }: { locale: string; path: string }) {
  const { home: t } = getContent(locale), now = language(locale);
  const links = (
    <>
      {SECTIONS.map((id) => <a key={id} href={`${href(locale, "/")}#${id}`}>{t.nav[id]}</a>)}
      <a href={href(locale, "/get-involved/")} aria-current={path === "/get-involved/" ? "page" : undefined}>{t.nav.join}</a>
    </>
  );
  return (
    <header className="top">
      <a className="mark" href={href(locale, "/")}><img src="/logo.svg" alt="Orbike" width={152} height={30} /></a>
      <nav className="wide" aria-label="Orbike">{links}</nav>
      <Menu className="langs" label={<><img src={`/flags/${now.locale}.svg`} alt="" width={28} height={28} /><span className="name">{now.name}</span><span className="hidden">{t.language}</span></>}>
        <nav aria-label={t.language}>
          {menuLanguages(locale).map((l) => <a key={l.locale} href={href(l.locale, path)} hrefLang={l.tag} lang={l.tag} dir={l.dir} aria-current={l.locale === locale ? "true" : undefined}><img src={`/flags/${l.locale}.svg`} alt="" width={28} height={28} />{l.name}</a>)}
          <a className="add" href={href(locale, "/get-involved/#translate")}>{t.addLanguage}</a>
        </nav>
      </Menu>
      <Menu className="menu" label={t.menu}><nav aria-label={t.menu}>{links}</nav></Menu>
    </header>
  );
}

/** Footer shared by all pages. */
export function Footer({ locale }: { locale: string }) {
  const { home: t, make } = getContent(locale);
  return (
    <footer>
      <span className="mark"><img src="/logo.svg" alt="Orbike" width={152} height={30} /></span>
      <div className="about">
        <p>{t.footer.status}</p>
        <p>{t.footer.designedBy} <a href={DESIGNER.url} rel="noopener">{DESIGNER.name}</a>. {t.footer.ai}</p>
      </div>
      <nav aria-label={t.footer.links}>
        <a href={href(locale, "/make-a-film/")}>{make.invite.button}</a>
        {CHANNELS.map((c) => <a key={c.url} href={c.url} rel="noopener">{c.name}</a>)}
        {locale === DEFAULT_LOCALE ? <a href="/get-involved/#translate">{t.addLanguage}</a> : <a href={editTranslation(language(locale).file)} rel="noopener">{t.improve}</a>}
      </nav>
    </footer>
  );
}
