import { generateText, Output } from "ai";
import { coachInstructions, coachModel, transcriptText } from "@/lib/prompts";
import { getPersona, getScenario } from "@/lib/scenarios";
import { Debrief, DebriefRequest } from "@/lib/schemas";
import { aiError } from "@/lib/ai-error";

export async function POST(req: Request) {
  const parsed = DebriefRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Bad request" }, { status: 400 });

  const { personaId, scenarioId, messages, state, pretendedCount, stats } = parsed.data;
  const persona = getPersona(personaId);
  const scenario = getScenario(scenarioId);
  if (!persona || !scenario) return Response.json({ error: "Unknown patient or scenario" }, { status: 400 });

  const got = scenario.keyPoints.filter((k) => state.understood.includes(k.id));
  const missed = scenario.keyPoints.filter((k) => !state.understood.includes(k.id));

  const prompt = `TRANSCRIPT
${transcriptText(persona, messages)}

WHAT THE PATIENT ACTUALLY UNDERSTOOD (from the patient's private state, which the clinician could not see)
Understood: ${got.map((k) => k.text).join(" | ") || "none"}
Missed: ${missed.map((k) => k.text).join(" | ") || "none"}
Wrong beliefs they left with: ${state.misunderstandings.join(" | ") || "none"}
Times the patient said yes/okay without really understanding: ${pretendedCount}

MEASURED DELIVERY STATS
Average reading grade level of the clinician's speech: ${stats.avgGrade ?? "n/a"} (target 6 or lower)
Average speaking pace: ${stats.avgWpm ? `${stats.avgWpm} wpm` : "n/a (typed)"} (target 90-130)
Medical jargon used: ${stats.jargon.join(", ") || "none"}
Teach-back questions: ${stats.teachBack}. Yes/no "does that make sense" checks: ${stats.yesNoChecks}.
Clinician share of words spoken: ${Math.round(stats.talkShare * 100)}%

Write the debrief.`;

  try {
    const { output } = await generateText({
      model: coachModel(),
      instructions: coachInstructions(persona, scenario),
      prompt,
      output: Output.object({ schema: Debrief }),
      maxOutputTokens: 6000,
      providerOptions: { openai: { reasoningEffort: "low", store: false } },
    });
    return Response.json(output);
  } catch (err) {
    return aiError(err, "debrief");
  }
}
