"use client";

import { TARGETS, gradeTone, wpmTone, type SessionStats, type Tone, type TurnStats } from "@/lib/analyze";
import { liveTip } from "@/lib/tips";

export const TONE_TEXT: Record<Tone, string> = {
  good: "text-emerald-700",
  warn: "text-amber-600",
  bad: "text-red-600",
  none: "text-stone-400",
};

export function LivePanel({ stats, last }: { stats: SessionStats; last: TurnStats | null }) {
  return (
    <aside className="space-y-3 lg:sticky lg:top-20 lg:self-start">
      <div className="rounded-2xl bg-teal-900 p-4 text-teal-50">
        <div className="text-[11px] font-semibold tracking-wide text-teal-300 uppercase">Live coach</div>
        <p className="mt-1.5 text-sm leading-snug">{liveTip(last, stats)}</p>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <Scale
          label="Pace"
          unit="wpm"
          min={50}
          max={210}
          lo={TARGETS.wpmLow}
          hi={TARGETS.wpmHigh}
          last={last?.wpm ?? null}
          avg={stats.avgWpm}
          tone={wpmTone(last?.wpm ?? stats.avgWpm)}
          empty="Talk (not type) to measure pace"
        />
        <div className="my-4 h-px bg-stone-100" />
        <Scale
          label="Reading level"
          unit="grade"
          min={0}
          max={18}
          lo={0}
          hi={TARGETS.grade}
          last={last?.grade ?? null}
          avg={stats.avgGrade}
          tone={gradeTone(last?.grade ?? stats.avgGrade)}
          empty="Say a full sentence or two"
        />
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <div className="flex items-baseline justify-between">
          <div className="text-xs font-semibold tracking-wide text-stone-500 uppercase">Jargon</div>
          <div className={`text-sm font-semibold ${stats.jargonTotal ? "text-amber-600" : "text-stone-400"}`}>
            {stats.jargonTotal}
          </div>
        </div>
        {stats.jargon.length === 0 ? (
          <p className="mt-2 text-xs text-stone-400">None yet. Nice.</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {stats.jargon.slice(0, 6).map((j) => (
              <li key={j.term} className="text-[12.5px] leading-snug">
                <span className="font-medium text-amber-700">{j.term}</span>
                {j.count > 1 && <span className="text-stone-400"> ×{j.count}</span>}
                <span className="text-stone-400"> → </span>
                <span className="text-stone-700">{j.plain}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Tile label="Teach-back" value={stats.teachBack} good={stats.teachBack > 0} hint="asked them to say it back" />
        <Tile
          label='"Make sense?"'
          value={stats.yesNoChecks}
          good={stats.yesNoChecks === 0}
          hint="yes/no checks"
        />
        <Tile
          label="You talked"
          value={stats.turns ? `${Math.round(stats.talkShare * 100)}%` : "–"}
          good={stats.talkShare <= TARGETS.talkShare}
          hint="of all words"
        />
        <Tile label="Fillers" value={stats.fillers} good={stats.fillers < 3} hint="um, basically…" />
      </div>
    </aside>
  );
}

function Scale(p: {
  label: string;
  unit: string;
  min: number;
  max: number;
  lo: number;
  hi: number;
  last: number | null;
  avg: number | null;
  tone: Tone;
  empty: string;
}) {
  const pct = (v: number) => `${Math.min(100, Math.max(0, ((v - p.min) / (p.max - p.min)) * 100))}%`;
  const shown = p.last ?? p.avg;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div className="text-xs font-semibold tracking-wide text-stone-500 uppercase">{p.label}</div>
        {shown != null ? (
          <div className={`text-sm font-semibold ${TONE_TEXT[p.tone]}`}>
            {p.unit === "grade" ? `grade ${Math.round(shown)}` : `${shown} ${p.unit}`}
          </div>
        ) : (
          <div className="text-xs text-stone-400">–</div>
        )}
      </div>
      <div className="relative mt-3 h-2 rounded-full bg-stone-100">
        <div
          className="absolute inset-y-0 rounded-full bg-emerald-200"
          style={{ left: pct(p.lo), width: `calc(${pct(p.hi)} - ${pct(p.lo)})` }}
        />
        {p.avg != null && (
          <div
            className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 bg-stone-400"
            style={{ left: pct(p.avg) }}
            title={`session average: ${p.avg}`}
          />
        )}
        {p.last != null && (
          <div
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-stone-900 shadow transition-all duration-500"
            style={{ left: pct(p.last) }}
          />
        )}
      </div>
      <div className="mt-1.5 text-[11px] text-stone-400">
        {shown == null
          ? p.empty
          : `Target ${p.unit === "grade" ? `≤ ${p.hi}` : `${p.lo}–${p.hi}`}${p.avg != null ? ` · session avg ${p.unit === "grade" ? Math.round(p.avg) : p.avg}` : ""}`}
      </div>
    </div>
  );
}

function Tile({ label, value, good, hint }: { label: string; value: number | string; good: boolean; hint: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-3">
      <div className="text-[11px] font-semibold tracking-wide text-stone-500 uppercase">{label}</div>
      <div className={`mt-1 text-xl font-semibold ${good ? "text-stone-900" : "text-amber-600"}`}>{value}</div>
      <div className="text-[11px] text-stone-400">{hint}</div>
    </div>
  );
}
