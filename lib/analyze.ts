// Everything in here is plain deterministic text analysis, no AI. It runs in
// the browser on every turn so the live panel can update instantly.

import { jargonRegex, lookupJargon, type JargonEntry } from "./jargon";

/* ------------------------------------------------------------ basics */

export function words(text: string): string[] {
  return text.match(/[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ0-9]+)*/g) ?? [];
}

export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => words(s).length > 0);
}

// Rough syllable count. Good enough for a readability estimate; it's the same
// kind of heuristic most Flesch-Kincaid calculators use.
export function syllables(word: string): number {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

// Flesch-Kincaid grade level. Patient materials are usually supposed to be
// at a 6th-8th grade reading level, and lower is better when English isn't
// someone's first language.
export function gradeLevel(text: string): number | null {
  const ws = words(text);
  if (ws.length < 5) return null; // too short to mean anything
  const ss = Math.max(1, sentences(text).length);
  const syl = ws.reduce((n, w) => n + syllables(w), 0);
  const g = 0.39 * (ws.length / ss) + 11.8 * (syl / ws.length) - 15.59;
  return Math.max(0, Math.round(g * 10) / 10);
}

/* ------------------------------------------------------ what we flag */

export type JargonHit = { term: string; index: number; entry: JargonEntry };

export function findJargon(text: string): JargonHit[] {
  const hits: JargonHit[] = [];
  for (const m of text.matchAll(jargonRegex())) {
    const entry = lookupJargon(m[1]);
    if (entry) hits.push({ term: m[1], index: m.index ?? 0, entry });
  }
  return hits;
}

// The speech recognizer in Chrome drops a lot of "um"s on its own, so this
// undercounts for spoken turns. Still catches the wordy ones.
const FILLER_RE = /\b(um+|uh+|uhm|erm|er|ah|hmm+|you know|basically|actually|literally|kind of|sort of|i mean)\b/gi;

export function findFillers(text: string): string[] {
  return [...text.matchAll(FILLER_RE)].map((m) => m[1].toLowerCase());
}

// Teach-back: asking the patient to say it back in their own words. This is
// the thing that actually tells you if they understood.
const TEACH_BACK_RE = [
  /in your own words/i,
  /(tell|explain|say)( it)?( back)? to me/i,
  /can you tell me (what|how|why|back)/i,
  /what (will|would) you tell your/i,
  /what did you (hear|understand)/i,
  /to make sure i (explained|was clear|did a good job)/i,
  /show me how you/i,
];

// "Does that make sense?" style checks. Almost everyone says yes to these,
// especially if they're being polite to a doctor in their second language.
const YES_NO_CHECK_RE = [
  /does (that|this|it|everything) make sense/i,
  /do you understand/i,
  /(any|have|got any) questions\??/i,
  /is (that|this|everything) (clear|ok|okay)/i,
  /\b(okay|ok|right|yeah|alright|got it|understand)\?\s*$/i,
  /you know what i mean/i,
  /are you following/i,
];

export const isTeachBack = (s: string) => TEACH_BACK_RE.some((r) => r.test(s));
export const isYesNoCheck = (s: string) => !isTeachBack(s) && YES_NO_CHECK_RE.some((r) => r.test(s));

const AFFIRM_RE = /^(yes|yeah|yea|ok|okay|sí|si|right|mm+|uh-huh|i understand|i see|alright|sure|thank you)(?![\p{L}])/iu;

// A short "yes, okay" from the patient. Not proof of anything on its own; the
// patient model tells us separately whether they actually understood.
export function isAffirmation(patientText: string): boolean {
  const t = patientText.trim();
  return AFFIRM_RE.test(t) && words(t).length <= 12;
}

/* --------------------------------------------------------- per turn */

export type TurnStats = {
  words: number;
  sentences: number;
  wordsPerSentence: number;
  grade: number | null;
  wpm: number | null;
  jargon: JargonHit[];
  fillers: string[];
  teachBack: number;
  yesNoChecks: number;
};

export function analyzeTurn(text: string, durationMs?: number | null): TurnStats {
  const ws = words(text);
  const ss = sentences(text);
  const wpm =
    durationMs && durationMs > 1500 && ws.length >= 4
      ? Math.round(ws.length / (durationMs / 60000))
      : null;
  return {
    words: ws.length,
    sentences: ss.length,
    wordsPerSentence: ss.length ? Math.round((ws.length / ss.length) * 10) / 10 : 0,
    grade: gradeLevel(text),
    wpm,
    jargon: findJargon(text),
    fillers: findFillers(text),
    teachBack: ss.filter(isTeachBack).length,
    yesNoChecks: ss.filter(isYesNoCheck).length,
  };
}

/* ------------------------------------------------------ per session */

export type SessionStats = {
  turns: number;
  clinicianWords: number;
  patientWords: number;
  talkShare: number; // fraction of all words that were the clinician's
  avgWpm: number | null;
  avgGrade: number | null;
  longestTurn: number;
  jargon: { term: string; count: number; plain: string; note?: string }[];
  jargonTotal: number;
  fillers: number;
  teachBack: number;
  yesNoChecks: number;
  patientAffirmations: number;
};

export function summarize(
  clinician: { text: string; stats: TurnStats }[],
  patient: string[],
): SessionStats {
  const clinicianWords = clinician.reduce((n, t) => n + t.stats.words, 0);
  const patientWords = patient.reduce((n, t) => n + words(t).length, 0);

  // Word-weighted, so one long paragraph counts more than "okay".
  const graded = clinician.filter((t) => t.stats.grade != null);
  const gw = graded.reduce((n, t) => n + t.stats.words, 0);
  const avgGrade = gw
    ? Math.round((graded.reduce((n, t) => n + (t.stats.grade ?? 0) * t.stats.words, 0) / gw) * 10) / 10
    : null;

  const spoken = clinician.filter((t) => t.stats.wpm != null);
  const sw = spoken.reduce((n, t) => n + t.stats.words, 0);
  const avgWpm = sw
    ? Math.round(spoken.reduce((n, t) => n + (t.stats.wpm ?? 0) * t.stats.words, 0) / sw)
    : null;

  const counts = new Map<string, { term: string; count: number; plain: string; note?: string }>();
  for (const t of clinician) {
    for (const h of t.stats.jargon) {
      const k = h.entry.term.toLowerCase();
      const cur = counts.get(k) ?? { term: h.entry.term, count: 0, plain: h.entry.plain, note: h.entry.note };
      cur.count++;
      counts.set(k, cur);
    }
  }
  const jargon = [...counts.values()].sort((a, b) => b.count - a.count);

  return {
    turns: clinician.length,
    clinicianWords,
    patientWords,
    talkShare: clinicianWords + patientWords ? clinicianWords / (clinicianWords + patientWords) : 0,
    avgWpm,
    avgGrade,
    longestTurn: Math.max(0, ...clinician.map((t) => t.stats.words)),
    jargon,
    jargonTotal: jargon.reduce((n, j) => n + j.count, 0),
    fillers: clinician.reduce((n, t) => n + t.stats.fillers.length, 0),
    teachBack: clinician.reduce((n, t) => n + t.stats.teachBack, 0),
    yesNoChecks: clinician.reduce((n, t) => n + t.stats.yesNoChecks, 0),
    patientAffirmations: patient.filter(isAffirmation).length,
  };
}

/* ---------------------------------------------------------- targets */

// The targets I'm grading against. Grade level comes from the usual
// "write patient info at a 6th grade level" guidance. The pace target is my
// own pick: a little slower than normal conversation (~150 wpm), since
// slowing down is the most common advice for talking with LEP patients.
export const TARGETS = {
  grade: 6,
  wpmLow: 90,
  wpmHigh: 130,
  wordsPerTurn: 60,
  talkShare: 0.65,
};

export type Tone = "good" | "warn" | "bad" | "none";

export function gradeTone(g: number | null): Tone {
  if (g == null) return "none";
  return g <= TARGETS.grade ? "good" : g <= TARGETS.grade + 3 ? "warn" : "bad";
}

export function wpmTone(w: number | null): Tone {
  if (w == null) return "none";
  if (w >= TARGETS.wpmLow && w <= TARGETS.wpmHigh) return "good";
  return w > TARGETS.wpmHigh + 30 || w < TARGETS.wpmLow - 30 ? "bad" : "warn";
}
