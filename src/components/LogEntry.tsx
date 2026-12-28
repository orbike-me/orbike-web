// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import { getContent } from "@/content";
import { logPath, logTitle } from "@/content/log";
import { href } from "@/i18n/config";
import { longDate } from "@/i18n/translate";
import Linked from "./Linked";
import { Footer, Header } from "./Shell";

export default function LogEntry({ locale, id }: { locale: string; id: string }) {
  const { home, involved, log } = getContent(locale), e = log.find((x) => String(x.id) === id)!;
  return (
    <>
      <a className="skip" href="#main">{home.skip}</a>
      <Header locale={locale} path={logPath(e)} />
      <main id="main" className="light">
        <article className="entry">
          <time dateTime={e.date}>{longDate(locale, e.date)}</time>
          <h1>{logTitle(e, involved.log.entry)}</h1>
          {e.image && <figure><img src={`/media/${e.image.file}`} alt={e.image.alt} width={e.image.w} height={e.image.h} /><figcaption>{e.image.caption}</figcaption></figure>}
          {e.body.map((b, i) => "h" in b ? <h2 key={i}>{b.h}</h2>
            : "p" in b ? <p key={i}><Linked text={b.p} locale={locale} /></p>
            : <ul key={i}>{b.list.map(([lead, text]) => <li key={lead}><b>{lead}</b> <Linked text={text} locale={locale} /></li>)}</ul>)}
          <p className="sign">{e.sign}</p>
          <p><a href={href(locale, "/get-involved/#log")}>{involved.log.all}</a></p>
        </article>
      </main>
      <Footer locale={locale} />
    </>
  );
}
