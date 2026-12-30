/**
 * Renders product copy stored as plain text (no HTML is ever injected):
 *   "## Heading"  -> sub-heading
 *   "- item"      -> bullet (consecutive lines form one list)
 *   other lines   -> paragraph
 * A leading "Label: " (short, no full stop) on a bullet or paragraph is shown in bold.
 */
const LABEL = /^([^:.]{2,48}):\s+(.+)$/;

function Line({ text }: { text: string }) {
  const m = LABEL.exec(text);
  return m ? <><strong>{m[1]}:</strong> {m[2]}</> : <>{text}</>;
}

export function ProductText({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) out.push(<ul key={out.length}>{list.map((t, i) => <li key={i}><Line text={t} /></li>)}</ul>);
    list = [];
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("- ")) { list.push(line.slice(2).trim()); continue; }
    flush();
    if (!line) continue;
    if (line.startsWith("## ")) out.push(<h3 key={out.length}>{line.slice(3).trim()}</h3>);
    else out.push(<p key={out.length}><Line text={line} /></p>);
  }
  flush();
  return <div className="pdesc">{out}</div>;
}

/** First paragraph-ish text, markers removed, for meta descriptions. */
export function plainSnippet(text: string, max = 160) {
  const s = text.replace(/^(## |- )/gm, "").replace(/\s+/g, " ").trim();
  return s.length > max ? s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : s;
}
