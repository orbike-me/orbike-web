// SPDX-FileCopyrightText: 2026 Visaroy
// SPDX-License-Identifier: GPL-3.0-only
// Reads and writes the gettext PO format, the part of it that translation programs need: https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html
export interface Entry { id: string; text: string; fuzzy: boolean; line: number; refs: string[]; notes: string[]; before?: string }
export interface Po { head: string[]; entries: Entry[]; errors: { line: number; text: string }[] }

export function parsePo(source: string): Po {
  const po: Po = { head: [], entries: [], errors: [] };
  const fresh = () => ({ id: "", text: "", fuzzy: false, line: 0, refs: [] as string[], notes: [] as string[], comments: [] as string[], before: undefined as string | undefined, last: "" });
  let now = fresh();
  const close = () => {
    const { comments, last, ...entry } = now;
    if (last === "id") po.errors.push({ line: entry.line, text: "msgstr is missing" });
    else if (last && !entry.id && !po.entries.length) po.head = comments;
    else if (last) po.entries.push(entry);
    now = fresh();
  };
  source.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim(), wrong = (text: string) => po.errors.push({ line: i + 1, text });
    if (!line || line.startsWith("#~")) return;
    if (line.startsWith("#")) {
      if (now.last === "text") close();
      if (line.startsWith("#,")) now.fuzzy = /\bfuzzy\b/.test(line);
      else if (line.startsWith("#:")) now.refs.push(...line.slice(2).trim().split(/\s+/));
      else if (line.startsWith("#.")) now.notes.push(line.slice(2).trim());
      else if (line.startsWith("#|")) { try { now.before = JSON.parse(line.replace(/^#\|\s*msgid\s*/, "")) as string; } catch { /* only a help for translators */ } }
      else now.comments.push(line.slice(1).trim());
      return;
    }
    const m = /^(?:(msgid|msgstr)\s+)?(".*")$/.exec(line);
    if (!m) return void wrong(/^msg(ctxt|id_plural|str\[)/.test(line) ? "msgctxt and plural forms are not used here" : "This line is not in the PO format. Is a quotation mark missing?");
    let value = "";
    try { value = JSON.parse(m[2]) as string; } catch { return void wrong('Write a quotation mark inside the text as \\" and a backslash as \\\\'); }
    if (m[1] === "msgid") {
      if (now.last) close();
      now.line = i + 1; now.last = "id"; now.id = value;
    } else if (m[1] === "msgstr") {
      if (now.last !== "id") return void wrong("msgstr without msgid");
      now.last = "text"; now.text = value;
    } else if (now.last) now[now.last as "id" | "text"] += value;
    else wrong("Text without msgid");
  });
  close();
  return po;
}

const quoted = (s: string) => JSON.stringify(s);
/** One entry per text, each on one line: a change in Git then shows exactly the texts that changed. */
export const writePo = (head: string[], language: string, entries: Omit<Entry, "line">[]) => [
  ...head.map((c) => (c ? `# ${c}` : "#")), 'msgid ""', 'msgstr ""',
  ...["Project-Id-Version: orbike.me", `Language: ${language}`, "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: 8bit"].map((l) => quoted(`${l}\n`)),
  ...entries.flatMap((e) => ["", ...e.notes.map((n) => `#. ${n}`), `#: ${e.refs.join(" ")}`, ...(e.fuzzy ? ["#, fuzzy", ...(e.before ? [`#| msgid ${quoted(e.before)}`] : [])] : []), `msgid ${quoted(e.id)}`, `msgstr ${quoted(e.text)}`]), "",
].join("\n");
