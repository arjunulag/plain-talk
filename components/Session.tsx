"use client";

import { useEffect, useRef, useState } from "react";
import { type SessionStats } from "@/lib/analyze";
import { MAX_CHARS, MAX_TURNS } from "@/lib/schemas";
import type { Persona, Scenario } from "@/lib/scenarios";
import { Avatar } from "./Studio";
import { Highlighted } from "./Highlighted";
import { LivePanel } from "./LivePanel";
import { useSpeech } from "./useSpeech";
import type { ClinicianTurn, Turn } from "./types";

const FEELING: Record<string, string> = {
  calm: "looks calm",
  nervous: "looks nervous",
  confused: "looks a little lost",
  scared: "looks scared",
  relieved: "looks relieved",
  overwhelmed: "looks overwhelmed",
  upset: "looks upset",
};

export function Session(props: {
  persona: Persona;
  scenario: Scenario;
  turns: Turn[];
  stats: SessionStats;
  waiting: boolean;
  error: string | null;
  voice: boolean;
  setVoice: (v: boolean) => void;
  onSend: (text: string, durationMs: number | null) => Promise<void>;
  onEnd: () => void;
  onExit: () => void;
}) {
  const { persona, scenario, turns, stats, waiting, error } = props;
  const first = persona.name.split(" ")[0];
  const [draft, setDraft] = useState("");
  const [showChart, setShowChart] = useState(true);
  const bottom = useRef<HTMLDivElement>(null);

  const clinicianTurns = turns.filter((t): t is ClinicianTurn => t.role === "clinician");
  const atLimit = clinicianTurns.length >= MAX_TURNS;

  const submit = async (text: string, durationMs: number | null) => {
    try {
      await props.onSend(text, durationMs);
    } catch {
      setDraft(text); // put it back so nothing is lost
    }
  };

  const speech = useSpeech(({ text, durationMs }) => void submit(text, durationMs));

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns.length, waiting, speech.interim]);

  const sendTyped = () => {
    const t = draft.trim();
    if (!t) return;
    setDraft("");
    void submit(t, null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10">
      {/* top bar */}
      <div className="sticky top-0 z-30 -mx-4 mb-4 flex flex-wrap items-center gap-3 border-b border-stone-200 bg-[var(--paper)]/90 px-4 py-3 backdrop-blur">
        <button onClick={props.onExit} className="text-sm text-stone-500 hover:text-stone-900">
          ← Back
        </button>
        <Avatar persona={persona} size={34} />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">
            {persona.name} <span className="font-normal text-stone-500">· {persona.language} · English: {persona.englishLevel}</span>
          </div>
          <div className="truncate text-xs text-stone-500">{scenario.title}</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-stone-600">
            <input type="checkbox" checked={props.voice} onChange={(e) => props.setVoice(e.target.checked)} />
            Read {first}&apos;s replies aloud
          </label>
          <span className="text-xs text-stone-400">
            {clinicianTurns.length}/{MAX_TURNS}
          </span>
          <button
            onClick={props.onEnd}
            disabled={clinicianTurns.length < 2 || waiting}
            className="rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-700 disabled:opacity-30"
          >
            End &amp; see what {first} understood
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)_300px]">
        {/* chart */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <button
              onClick={() => setShowChart((v) => !v)}
              className="flex w-full items-center justify-between text-left text-xs font-semibold tracking-wide text-stone-500 uppercase"
            >
              The chart <span>{showChart ? "−" : "+"}</span>
            </button>
            {showChart && (
              <>
                <ul className="mt-3 space-y-2 font-mono text-[11.5px] leading-snug text-stone-700">
                  {scenario.chart.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
                <div className="mt-5 text-xs font-semibold tracking-wide text-stone-500 uppercase">
                  {first} needs to leave knowing
                </div>
                <ul className="mt-2 space-y-1.5 text-[13px] leading-snug">
                  {scenario.keyPoints.map((k) => (
                    <li key={k.id} className="flex gap-2">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-stone-300" />
                      {k.text}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[11px] leading-snug text-stone-400">
                  You won&apos;t see what {first} actually understood until the end. Just like real life.
                </p>
              </>
            )}
          </div>
        </aside>

        {/* conversation */}
        <section className="flex min-h-[70vh] flex-col rounded-2xl border border-stone-200 bg-white">
          <div className="flex-1 space-y-4 p-4 sm:p-6">
            <div className="rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-600 italic">{persona.scene}</div>

            {turns.map((t, i) =>
              t.role === "clinician" ? (
                <div key={i} className="flex flex-col items-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-stone-900 px-4 py-2.5 text-[15px] leading-relaxed text-white">
                    <Highlighted text={t.text} dark />
                  </div>
                  <TurnMeta t={t} />
                </div>
              ) : (
                <div key={i} className="flex items-start gap-2.5">
                  <Avatar persona={persona} size={30} />
                  <div className="max-w-[85%]">
                    <div className="rounded-2xl rounded-tl-md bg-stone-100 px-4 py-2.5 text-[15px] leading-relaxed">
                      {t.text}
                    </div>
                    <div className="mt-1 pl-1 text-[11px] text-stone-400 italic">
                      {first} {FEELING[t.patient.feeling] ?? ""}
                    </div>
                  </div>
                </div>
              ),
            )}

            {speech.listening && (
              <div className="flex flex-col items-end">
                <div className="max-w-[85%] rounded-2xl rounded-br-md border-2 border-dashed border-stone-300 px-4 py-2.5 text-[15px] text-stone-500">
                  {speech.interim || "Listening…"}
                </div>
              </div>
            )}

            {waiting && (
              <div className="flex items-center gap-2.5">
                <Avatar persona={persona} size={30} />
                <div className="flex gap-1 rounded-2xl bg-stone-100 px-4 py-3">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400"
                      style={{ animationDelay: `${d * 120}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {turns.length === 0 && !speech.listening && (
              <p className="pt-6 text-center text-sm text-stone-400">
                Press the mic and start talking. Pretend {first} is right in front of you.
              </p>
            )}
            <div ref={bottom} />
          </div>

          {(error || speech.error) && (
            <div className="mx-4 mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error ?? speech.error}</div>
          )}

          {/* composer */}
          <div className="border-t border-stone-200 p-3 sm:p-4">
            {atLimit ? (
              <div className="text-center text-sm text-stone-500">
                That&apos;s the turn limit for one session.{" "}
                <button onClick={props.onEnd} className="font-semibold text-stone-900 underline">
                  See the debrief
                </button>
              </div>
            ) : (
              <div className="flex items-end gap-2">
                {speech.supported && (
                  <button
                    onClick={speech.listening ? speech.stop : speech.start}
                    disabled={waiting}
                    title={speech.listening ? "Stop and send" : "Talk"}
                    className={`flex h-12 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition disabled:opacity-40 ${
                      speech.listening
                        ? "bg-red-600 text-white shadow-[0_0_0_6px_rgba(220,38,38,0.15)]"
                        : "bg-teal-700 text-white hover:bg-teal-800"
                    }`}
                  >
                    <MicIcon />
                    {speech.listening ? "Done" : "Talk"}
                  </button>
                )}
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, MAX_CHARS))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendTyped();
                    }
                  }}
                  rows={1}
                  placeholder={speech.supported ? "…or type here and press Enter" : `Type what you'd say to ${first}`}
                  disabled={waiting || speech.listening}
                  className="max-h-40 min-h-12 flex-1 resize-none rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-[15px] outline-none focus:border-stone-400 disabled:opacity-50"
                />
                <button
                  onClick={sendTyped}
                  disabled={waiting || !draft.trim()}
                  className="h-12 shrink-0 rounded-full border border-stone-300 px-4 text-sm font-semibold transition hover:bg-stone-100 disabled:opacity-30"
                >
                  Send
                </button>
              </div>
            )}
            <p className="mt-2 text-[11px] text-stone-400">
              Pace is only measured when you talk. Typed turns still get grade level, jargon and teach-back checks.
            </p>
          </div>
        </section>

        <LivePanel stats={stats} last={clinicianTurns.at(-1)?.stats ?? null} />
      </div>
    </div>
  );
}

function TurnMeta({ t }: { t: ClinicianTurn }) {
  const s = t.stats;
  const bits = [
    s.wpm != null ? `${s.wpm} wpm` : null,
    s.grade != null ? `grade ${Math.round(s.grade)}` : null,
    `${s.words} words`,
    s.jargon.length ? `${s.jargon.length} jargon` : null,
    s.teachBack ? "✓ teach-back" : null,
  ].filter(Boolean);
  return <div className="mt-1 pr-1 text-[11px] text-stone-400">{bits.join(" · ")}</div>;
}

function MicIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0M12 17v5" />
    </svg>
  );
}
