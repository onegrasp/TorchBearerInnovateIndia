import Link from "next/link";

const LINK = /\[([^\]]+)\]\(([^)\s]+(?:\([^)]*\))?[^)\s]*)\)/g;

/** Turns [label](url) into links; internal paths use the router, external ones open in a new tab. */
function inline(text: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    out.push(text.slice(last, m.index));
    const [all, label, href] = m;
    const cls = "font-medium text-primary underline decoration-accent underline-offset-2 hover:decoration-primary";
    out.push(href!.startsWith("/")
      ? <Link key={m.index} href={href!} className={cls}>{label}</Link>
      : <a key={m.index} href={href} target="_blank" rel="noopener" className={cls}>{label}</a>);
    last = m.index! + all.length;
  }
  out.push(text.slice(last));
  return out;
}

export function PostBody({ body }: { body: string }) {
  return (
    <div className="space-y-4 text-[1.02rem] leading-relaxed text-foreground">
      {body.split("\n").reduce<string[][]>((blocks, line) => {
        const prev = blocks.at(-1);
        // Headings stand alone; consecutive list items form one list.
        if (!line.trim()) blocks.push([]);
        else if (line.startsWith("## ")) blocks.push([line], []);
        else if (prev?.length && prev[0]!.startsWith("- ") !== line.startsWith("- ")) blocks.push([line]);
        else if (prev) prev.push(line);
        else blocks.push([line]);
        return blocks;
      }, []).filter((b) => b.length).map((b, i) => {
        if (b[0]!.startsWith("## ")) return <h2 key={i} className="h-section pt-4 text-[1.35rem] text-primary">{b[0]!.slice(3)}</h2>;
        if (b[0]!.startsWith("- ")) return <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-accent-strong">{b.map((l) => <li key={l}>{inline(l.slice(2))}</li>)}</ul>;
        return <p key={i}>{inline(b.join(" "))}</p>;
      })}
    </div>
  );
}
