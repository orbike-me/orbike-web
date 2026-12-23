// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
import type { Metadata } from "next";
import Linked from "@/components/Linked";
import { Footer, Header } from "@/components/Shell";
import { getDict } from "@/content";
import { log, logDate, logPath, logTitle } from "@/content/log";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };
const find = async (params: Props["params"]) => { const { id } = await params; return log.find((e) => String(e.id) === id)!; };
export const dynamicParams = false;
export const generateStaticParams = () => log.map((e) => ({ id: String(e.id) }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await find(params);
  return pageMetadata(logPath(e), logTitle(e), e.summary);
}

export default async function Page({ params }: Props) {
  const e = await find(params);
  return (
    <>
      <a className="skip" href="#main">{getDict("en").skip}</a>
      <Header locale="en" />
      <main id="main" className="light">
        <article className="entry">
          <time dateTime={e.date}>{logDate(e)}</time>
          <h1>{logTitle(e)}</h1>
          {e.image && <figure><img src={`/media/${e.image.file}`} alt={e.image.alt} width={e.image.w} height={e.image.h} /><figcaption>{e.image.caption}</figcaption></figure>}
          {e.body.map((b, i) => "h" in b ? <h2 key={i}>{b.h}</h2>
            : "p" in b ? <p key={i}><Linked text={b.p} /></p>
            : <ul key={i}>{b.list.map(([lead, text]) => <li key={lead}><b>{lead}</b> <Linked text={text} /></li>)}</ul>)}
          <p className="sign">{e.sign}</p>
          <p><a href="/get-involved/#log">All build logs</a></p>
        </article>
      </main>
      <Footer locale="en" />
    </>
  );
}
