"use client";

import { useEffect, useRef, useState } from "react";
import { TARGETS, gradeTone, wpmTone, type SessionStats } from "@/lib/analyze";
import type { Persona, Scenario } from "@/lib/scenarios";
import type { Debrief, HiddenState } from "@/lib/schemas";
import { Avatar } from "./Studio";
import { Highlighted } from "./Highlighted";
import { TONE_TEXT } from "./LivePanel";
import type { ClinicianTurn, Turn } from "./types";

const SCORE_LABELS: Record<keyof Debrief["scores"], string> = {
  plain_language: "Plain language",
  pacing_and_chunking: "Pacing & chunking",
  checking_understanding: "Checking understanding",
  empathy: "Empathy",
  key_points_covered: "Covered the key points",
};

export function DebriefView(props: {
  persona: Persona;
  scenario: Scenario;
  turns: Turn[];
  stats: SessionStats;
  hidden: HiddenState;
  onRetry: () => void;
  onPick: () => void;
}) {
  const { persona, scenario, turns, stats, hidden } = props;
  const first = persona.name.split(" ")[0];
  const pretended = turns.filter((t) => t.role === "patient" && t.patient.pretended).length;
  const got = scenario.keyPoints.filter((k) => hidden.understood.includes(k.id));
  const clinician = turns.filter((t): t is ClinicianTurn => t.role === "clinician");

  const [coach, setCoach] = useState<Debrief | null>(null);
  const [coachError, setCoachError] = useState<string | null>(null);
  const asked = useRef(false);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    fetch("/api/debrief", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        personaId: persona.id,
        scenarioId: scenario.id,
        messages: turns.map((t) => ({ role: t.role, text: t.text })),
        state: hidden,
        pretendedCount: pretended,
        stats: {
          avgGrade: stats.avgGrade,
          avgWpm: stats.avgWpm,
          jargon: stats.jargon.map((j) => j.term),
          teachBack: stats.teachBack,
          yesNoChecks: stats.yesNoChecks,
          talkShare: stats.talkShare,
        },
      }),
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error ?? "The coach didn't respond.");
        setCoach(d as Debrief);
      })
      .catch((e) => setCoachError(e instanceof Error ? e.message : String(e)));
  }, [persona.id, scenario.id, turns, hidden, pretended, stats]);

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24">
      <div className="flex items-center gap-3 pt-2">
        <Avatar persona={persona} size={44} />
        <div>
          <div className="text-sm text-stone-500">Debrief · {scenario.title}</div>
          <div className="font-semibold">{persona.name}</div>
        </div>
        <div className="ml-auto flex gap-2">
          <button onClick={props.onPick} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-100">
            New patient
          </button>
          <button onClick={props.onRetry} className="rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700">
            Try again
          </button>
        </div>
      </div>

      {/* the reveal */}
      <section className="mt-6 rounded-3xl bg-stone-900 p-6 text-stone-50 sm:p-8">
        <div className="text-xs font-semibold tracking-wide text-teal-300 uppercase">What {first} actually understood</div>
        <h1 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
          {first} left understanding{" "}
          <span className={got.length === scenario.keyPoints.length ? "text-emerald-300" : "text-amber-300"}>
            {got.length} of {scenario.keyPoints.length}
          </span>{" "}
          key points
          {pretended > 0 && (
            <>
              , and said &ldquo;yes&rdquo; or &ldquo;okay&rdquo; <span className="text-amber-300">{pretended}×</span> without
              really getting it
            </>
          )}
          .
        </h1>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {scenario.keyPoints.map((k) => {
            const ok = hidden.understood.includes(k.id);
            return (
              <li key={k.id} className={`flex gap-2.5 rounded-xl px-3 py-2.5 text-sm ${ok ? "bg-emerald-400/10" : "bg-white/5"}`}>
                <span className={ok ? "text-emerald-300" : "text-stone-500"}>{ok ? "✓" : "✗"}</span>
                <span className={ok ? "" : "text-stone-400"}>{k.text}</span>
              </li>
            );
          })}
        </ul>
        {hidden.misunderstandings.length > 0 && (
          <div className="mt-5 rounded-xl border border-red-400/30 bg-red-500/10 p-4">
            <div className="text-xs font-semibold tracking-wide text-red-300 uppercase">And walked out believing</div>
            <ul className="mt-2 space-y-1 text-sm">
              {hidden.misunderstandings.map((m) => (
                <li key={m}>• {m}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* numbers */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat label="Avg reading level" value={stats.avgGrade != null ? `grade ${Math.round(stats.avgGrade)}` : "–"} cls={TONE_TEXT[gradeTone(stats.avgGrade)]} sub={`target ≤ ${TARGETS.grade}`} />
        <Stat label="Avg pace" value={stats.avgWpm != null ? `${stats.avgWpm} wpm` : "–"} cls={TONE_TEXT[wpmTone(stats.avgWpm)]} sub={`target ${TARGETS.wpmLow}–${TARGETS.wpmHigh}`} />
        <Stat label="Jargon" value={String(stats.jargonTotal)} cls={stats.jargonTotal ? "text-amber-600" : "text-emerald-700"} sub={stats.jargon.slice(0, 3).map((j) => j.term).join(", ") || "none"} />
        <Stat label="Teach-back" value={String(stats.teachBack)} cls={stats.teachBack ? "text-emerald-700" : "text-amber-600"} sub={`vs ${stats.yesNoChecks} "make sense?"`} />
        <Stat label="You talked" value={`${Math.round(stats.talkShare * 100)}%`} cls={stats.talkShare <= TARGETS.talkShare ? "text-emerald-700" : "text-amber-600"} sub="of all words" />
      </section>

      <GradeChart turns={clinician} />

      {/* coach */}
      <section className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold tracking-wide text-teal-700 uppercase">Coach feedback</div>
        {coachError ? (
          <p className="mt-3 text-sm text-red-700">{coachError}</p>
        ) : !coach ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-stone-500">Reading through your conversation…</p>
            {[80, 60, 70].map((w) => (
              <div key={w} className="h-3 animate-pulse rounded bg-stone-100" style={{ width: `${w}%` }} />
            ))}
          </div>
        ) : (
          <>
            <p className="mt-2 font-serif text-2xl leading-snug">{coach.headline}</p>
            <div className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {(Object.keys(SCORE_LABELS) as (keyof Debrief["scores"])[]).map((k) => (
                <div key={k}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium">{SCORE_LABELS[k]}</span>
                    <span className="text-stone-500">{coach.scores[k].score}/5</span>
                  </div>
                  <div className="mt-1 flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className={`h-1.5 flex-1 rounded-full ${n <= coach.scores[k].score ? (coach.scores[k].score >= 4 ? "bg-emerald-500" : coach.scores[k].score === 3 ? "bg-amber-400" : "bg-red-400") : "bg-stone-100"}`}
                      />
                    ))}
                  </div>
                  <div className="mt-1 text-xs text-stone-500">{coach.scores[k].why}</div>
                </div>
              ))}
            </div>

            {coach.moments.length > 0 && (
              <div className="mt-8">
                <div className="text-sm font-semibold">Moments to redo</div>
                <div className="mt-3 space-y-3">
                  {coach.moments.map((m, i) => (
                    <div key={i} className="rounded-2xl bg-stone-50 p-4">
                      <div className="text-sm text-stone-500">You said</div>
                      <div className="mt-0.5 text-[15px]">&ldquo;<Highlighted text={m.quote} />&rdquo;</div>
                      <div className="mt-2 text-sm text-stone-700">{m.issue}</div>
                      <div className="mt-3 rounded-xl border-l-4 border-emerald-500 bg-white px-3 py-2 text-[15px]">
                        <span className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">Try</span>
                        <div className="mt-0.5">&ldquo;{m.try_instead}&rdquo;</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {coach.did_well.length > 0 && (
                <div>
                  <div className="text-sm font-semibold">What worked</div>
                  <ul className="mt-2 space-y-1.5 text-sm text-stone-700">
                    {coach.did_well.map((d) => (
                      <li key={d}>✓ {d}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="rounded-2xl bg-teal-900 p-4 text-teal-50">
                <div className="text-xs font-semibold tracking-wide text-teal-300 uppercase">Next time</div>
                <p className="mt-1 text-sm leading-relaxed">{coach.next_time}</p>
              </div>
            </div>
          </>
        )}
      </section>

      {/* replay */}
      <section className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
        <div className="text-xs font-semibold tracking-wide text-stone-500 uppercase">Replay, with what {first} was thinking</div>
        <div className="mt-4 space-y-4">
          {turns.map((t, i) =>
            t.role === "clinician" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-stone-900 px-4 py-2.5 text-[15px] leading-relaxed text-white">
                  <Highlighted text={t.text} dark />
                </div>
              </div>
            ) : (
              <div key={i} className="flex items-start gap-2.5">
                <Avatar persona={persona} size={28} />
                <div className="max-w-[85%]">
                  <div className="rounded-2xl rounded-tl-md bg-stone-100 px-4 py-2.5 text-[15px] leading-relaxed">{t.text}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 pl-1 text-[11px]">
                    {t.patient.pretended && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                        said yes, but didn&apos;t understand
                      </span>
                    )}
                    {t.patient.confused_by.map((c) => (
                      <span key={c} className="rounded-full bg-red-50 px-2 py-0.5 text-red-700">
                        lost at &ldquo;{c}&rdquo;
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ),
          )}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, sub, cls }: { label: string; value: string; sub: string; cls: string }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="text-[11px] font-semibold tracking-wide text-stone-500 uppercase">{label}</div>
      <div className={`mt-1 text-xl font-semibold ${cls}`}>{value}</div>
      <div className="mt-0.5 truncate text-[11px] text-stone-400">{sub}</div>
    </div>
  );
}

// Reading level of each thing you said, in order, against the grade-6 line.
function GradeChart({ turns }: { turns: ClinicianTurn[] }) {
  const pts = turns.map((t) => t.stats.grade);
  if (pts.filter((g) => g != null).length < 2) return null;
  const W = 640;
  const H = 140;
  const max = Math.max(14, ...pts.map((g) => g ?? 0));
  const bw = Math.min(W / pts.length, 56);
  const y = (g: number) => H - (g / max) * H;
  const color = { good: "#10b981", warn: "#f59e0b", bad: "#ef4444", none: "#e7e5e4" };
  return (
    <section className="mt-6 rounded-3xl border border-stone-200 bg-white p-6">
      <div className="flex items-baseline justify-between">
        <div className="text-xs font-semibold tracking-wide text-stone-500 uppercase">Reading level, turn by turn</div>
        <div className="text-[11px] text-stone-400">dashed line = grade {TARGETS.grade}</div>
      </div>
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="mt-4 w-full" role="img" aria-label="Reading grade level per turn">
        {pts.map((g, i) => (
          <g key={i}>
            <rect
              x={i * bw + bw * 0.18}
              width={bw * 0.64}
              y={Math.min(H - 3, g == null ? H : y(g))}
              height={Math.max(3, g == null ? 0 : H - y(g))}
              rx={3}
              fill={color[gradeTone(g)]}
            />
            <text x={i * bw + bw / 2} y={H + 14} textAnchor="middle" fontSize="10" fill="#a8a29e">
              {i + 1}
            </text>
          </g>
        ))}
        <line x1={0} x2={W} y1={y(TARGETS.grade)} y2={y(TARGETS.grade)} stroke="#57534e" strokeDasharray="4 4" strokeWidth={1} />
      </svg>
    </section>
  );
}
