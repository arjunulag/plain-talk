import { TARGETS, type SessionStats, type TurnStats } from "./analyze";

// The one-line nudge in the live panel. Deterministic on purpose: it reacts
// instantly and never makes something up. Ordered by what matters most.
export function liveTip(last: TurnStats | null, session: SessionStats): string {
  if (!last) {
    return "Start with the most important thing, in one short sentence. Then stop and let them react.";
  }
  const j = last.jargon[0];
  if (j?.entry.note) return `"${j.term}": ${j.entry.note}`;
  if (j) return `You said "${j.term}". Try something like "${j.entry.plain}".`;
  if (last.wpm && last.wpm > TARGETS.wpmHigh) {
    return `That was ${last.wpm} words a minute. Slow down and pause between ideas.`;
  }
  if (last.words > TARGETS.wordsPerTurn) {
    return `${last.words} words in one go is a lot to hold. Give one or two pieces, then check.`;
  }
  if (last.grade != null && last.grade > TARGETS.grade + 2) {
    return `That reads at about grade ${Math.round(last.grade)}. Shorter sentences and shorter words will help.`;
  }
  if (last.yesNoChecks > 0) {
    return `"Does that make sense?" almost always gets a yes. Try: "Can you tell me in your own words what we talked about?"`;
  }
  if (session.turns >= 3 && session.teachBack === 0) {
    return `Good moment for teach-back: "I want to make sure I explained it well. What will you tell your family?"`;
  }
  if (last.teachBack > 0) return "Nice, that's teach-back. Listen for anything they got wrong and fix it gently.";
  return "Clear and short. Keep it up, and leave space for them to talk.";
}
