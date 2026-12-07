import { findFillers, findJargon } from "@/lib/analyze";

// Renders a clinician turn with jargon underlined (hover for a plain-English
// swap) and filler words dimmed.
export function Highlighted({ text, dark = false }: { text: string; dark?: boolean }) {
  type Mark = { start: number; end: number; kind: "jargon" | "filler"; tip?: string };
  const marks: Mark[] = findJargon(text).map((h) => ({
    start: h.index,
    end: h.index + h.term.length,
    kind: "jargon",
    tip: `Try: "${h.entry.plain}"${h.entry.note ? `. ${h.entry.note}` : ""}`,
  }));

  if (findFillers(text).length) {
    const re = /\b(um+|uh+|uhm|erm|basically|actually|literally|kind of|sort of|you know|i mean)\b/gi;
    for (const m of text.matchAll(re)) {
      const start = m.index ?? 0;
      if (!marks.some((x) => start < x.end && start + m[0].length > x.start)) {
        marks.push({ start, end: start + m[0].length, kind: "filler" });
      }
    }
  }
  marks.sort((a, b) => a.start - b.start);

  const out: React.ReactNode[] = [];
  let i = 0;
  marks.forEach((m, k) => {
    if (m.start > i) out.push(text.slice(i, m.start));
    const word = text.slice(m.start, m.end);
    out.push(
      m.kind === "jargon" ? (
        <span key={k} className="group relative cursor-help">
          <span
            className={`underline decoration-2 underline-offset-[3px] ${dark ? "decoration-amber-300" : "decoration-amber-500"}`}
          >
            {word}
          </span>
          <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 hidden w-56 -translate-x-1/2 rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs leading-snug font-normal text-white shadow-lg group-hover:block">
            {m.tip}
          </span>
        </span>
      ) : (
        <span key={k} className="opacity-50 line-through decoration-1">
          {word}
        </span>
      ),
    );
    i = m.end;
  });
  if (i < text.length) out.push(text.slice(i));
  return <>{out}</>;
}
