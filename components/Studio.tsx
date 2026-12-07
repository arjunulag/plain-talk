"use client";

import { useMemo, useState } from "react";
import { analyzeTurn, summarize } from "@/lib/analyze";
import { PERSONAS, SCENARIOS, type Persona, type Scenario } from "@/lib/scenarios";
import type { HiddenState, PatientTurn } from "@/lib/schemas";
import { Session } from "./Session";
import { DebriefView } from "./DebriefView";
import { speak, stopSpeaking } from "./useSpeech";
import type { ClinicianTurn, Turn } from "./types";

type Phase = "pick" | "talk" | "debrief";

const EMPTY: HiddenState = { understood: [], misunderstandings: [] };

export function Studio({ intro, outro }: { intro?: React.ReactNode; outro?: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("pick");
  const [persona, setPersona] = useState<Persona>(PERSONAS[0]);
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [hidden, setHidden] = useState<HiddenState>(EMPTY);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voice, setVoice] = useState(true);

  const clinician = turns.filter((t): t is ClinicianTurn => t.role === "clinician");
  const stats = useMemo(
    () =>
      summarize(
        clinician.map((t) => ({ text: t.text, stats: t.stats })),
        turns.filter((t) => t.role === "patient").map((t) => t.text),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [turns],
  );

  function begin() {
    setTurns([]);
    setHidden(EMPTY);
    setError(null);
    setPhase("talk");
    window.scrollTo({ top: 0 });
  }

  async function send(text: string, durationMs: number | null) {
    const clean = text.trim();
    if (!clean || waiting) return;
    const turn: ClinicianTurn = { role: "clinician", text: clean, stats: analyzeTurn(clean, durationMs), durationMs };
    const next = [...turns, turn];
    setTurns(next);
    setWaiting(true);
    setError(null);
    try {
      const res = await fetch("/api/patient", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          personaId: persona.id,
          scenarioId: scenario.id,
          messages: next.map((t) => ({ role: t.role, text: t.text })),
          state: hidden,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      const p = data as PatientTurn;
      setTurns((cur) => [...cur, { role: "patient", text: p.reply, patient: p }]);
      setHidden({ understood: p.understood, misunderstandings: p.misunderstandings });
      if (voice) speak(p.reply);
    } catch (e) {
      // Take the turn back out so they can retry it.
      setTurns((cur) => cur.filter((t) => t !== turn));
      setError(e instanceof Error ? e.message : String(e));
      throw e;
    } finally {
      setWaiting(false);
    }
  }

  function end() {
    stopSpeaking();
    setPhase("debrief");
    window.scrollTo({ top: 0 });
  }

  if (phase === "talk") {
    return (
      <Session
        persona={persona}
        scenario={scenario}
        turns={turns}
        stats={stats}
        waiting={waiting}
        error={error}
        voice={voice}
        setVoice={setVoice}
        onSend={send}
        onEnd={end}
        onExit={() => {
          stopSpeaking();
          setPhase("pick");
        }}
      />
    );
  }

  if (phase === "debrief") {
    return (
      <DebriefView
        persona={persona}
        scenario={scenario}
        turns={turns}
        stats={stats}
        hidden={hidden}
        onRetry={begin}
        onPick={() => setPhase("pick")}
      />
    );
  }

  return (
    <>
    {intro}
    <section id="practice" className="mx-auto max-w-5xl scroll-mt-8 px-5 pb-20">
      <h2 className="font-serif text-3xl tracking-tight">Pick a patient</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {PERSONAS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPersona(p)}
            className={`flex flex-col rounded-2xl border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
              persona.id === p.id ? "border-stone-900 ring-2 ring-stone-900" : "border-stone-200"
            }`}
          >
            <div className="flex items-center gap-3">
              <Avatar persona={p} />
              <div>
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-stone-500">
                  {p.age} · {p.home}
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
              <span className="rounded-full bg-stone-100 px-2 py-0.5">{p.language}</span>
              <span className="rounded-full bg-stone-100 px-2 py-0.5">English: {p.englishLevel}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{p.blurb}</p>
          </button>
        ))}
      </div>

      <h2 className="mt-12 font-serif text-3xl tracking-tight">Pick the conversation</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => setScenario(s)}
            className={`flex flex-col rounded-2xl border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
              scenario.id === s.id ? "border-stone-900 ring-2 ring-stone-900" : "border-stone-200"
            }`}
          >
            <div className="text-[11px] font-medium tracking-wide text-teal-700 uppercase">{s.tag}</div>
            <div className="mt-1 font-semibold">{s.title}</div>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">{s.summary}</p>
          </button>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <button
          onClick={begin}
          className="rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
        >
          Start talking to {persona.name.split(" ")[0]} →
        </button>
        <span className="text-sm text-stone-500">
          Works best in Chrome or Edge with a mic. You can type too.
        </span>
      </div>
    </section>
    {outro}
    </>
  );
}

export function Avatar({ persona, size = 40 }: { persona: Persona; size?: number }) {
  const initials = persona.name
    .split(" ")
    .map((w) => w[0])
    .join("");
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
      style={{ background: persona.color, width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  );
}
