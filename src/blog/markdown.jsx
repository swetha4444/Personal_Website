import React from "react";
import { Link } from "react-router-dom";
import Chart from "./Chart";

// Small Markdown reader for blog posts: headings, paragraphs, lists, quotes, code blocks, images and inline styles.
export function parsePost(raw) {
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  const meta = {}, body = m ? m[2] : raw;
  if (m) m[1].split("\n").forEach((l) => { const i = l.indexOf(":"); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  meta.tags = (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
  const words = body.trim().split(/\s+/).length;
  meta.minutes = Math.max(1, Math.round(words / 200));
  return { meta, body };
}

const INLINE = /(`[^`]+`)|(!\[[^\]]*\]\([^)]+\))|(\[[^\]]+\]\([^)]+\))|(\*\*[^*]+\*\*)|(\*[^*]+\*)/g;

function inline(text, key = "") {
  const out = []; let last = 0, k = 0, m;
  INLINE.lastIndex = 0;
  while ((m = INLINE.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0], id = `${key}-${k++}`;
    if (m[1]) out.push(<code key={id}>{t.slice(1, -1)}</code>);
    else if (m[2]) { const [, alt, src] = t.match(/!\[([^\]]*)\]\(([^)]+)\)/); out.push(<img key={id} src={src} alt={alt} loading="lazy" />); }
    else if (m[3]) {
      const [, label, href] = t.match(/\[([^\]]+)\]\(([^)]+)\)/);
      out.push(/^https?:|^mailto:/.test(href)
        ? <a key={id} href={href} target="_blank" rel="noreferrer">{label}</a>
        : <Link key={id} to={href}>{label}</Link>);
    }
    else if (m[4]) out.push(<strong key={id}>{t.slice(2, -2)}</strong>);
    else out.push(<em key={id}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }) {
  const lines = source.replace(/\r/g, "").split("\n");
  const els = []; let i = 0, n = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const code = []; i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      if (lang === "chart") els.push(<Chart key={n++} spec={code.join("\n")} />);
      else els.push(<pre key={n++}><code>{code.join("\n")}</code></pre>);
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) { const Tag = `h${Math.min(h[1].length + 1, 5)}`; els.push(<Tag key={n++}>{inline(h[2], n)}</Tag>); i++; continue; }
    if (line.startsWith(">")) {
      const q = []; while (i < lines.length && lines[i].startsWith(">")) q.push(lines[i++].replace(/^>\s?/, ""));
      els.push(<blockquote key={n++}>{inline(q.join(" "), n)}</blockquote>); continue;
    }
    if (line.trim().startsWith("|")) {
      const rows = []; while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const [head, , ...body] = rows, id = n++;
      els.push(<div className="prose-table" key={id}><table><thead><tr>{cells(head).map((c, j) => <th key={j}>{inline(c, `${id}h${j}`)}</th>)}</tr></thead><tbody>{body.map((r, a) => <tr key={a}>{cells(r).map((c, j) => <td key={j}>{inline(c, `${id}-${a}-${j}`)}</td>)}</tr>)}</tbody></table></div>); continue;
    }
    const ul = /^\s*[-*]\s+/, ol = /^\s*\d+\.\s+/;
    if (ul.test(line) || ol.test(line)) {
      const re = ul.test(line) ? ul : ol, items = [];
      while (i < lines.length && re.test(lines[i])) items.push(lines[i++].replace(re, ""));
      const Tag = re === ul ? "ul" : "ol";
      const id = n++;
      els.push(<Tag key={id}>{items.map((t, j) => <li key={j}>{inline(t, `${id}-${j}`)}</li>)}</Tag>); continue;
    }
    const p = [];
    while (i < lines.length && lines[i].trim() && !/^(```|\||#{1,4}\s|>|\s*[-*]\s|\s*\d+\.\s)/.test(lines[i])) p.push(lines[i++]);
    els.push(<p key={n++}>{inline(p.join(" "), n)}</p>);
  }
  return <div className="prose-file">{els}</div>;
}
