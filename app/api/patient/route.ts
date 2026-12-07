import { generateText, Output } from "ai";
import { PATIENT_REASONING, patientInstructions, patientModel } from "@/lib/prompts";
import { getPersona, getScenario } from "@/lib/scenarios";
import { PatientRequest, PatientTurn } from "@/lib/schemas";
import { aiError } from "@/lib/ai-error";

export async function POST(req: Request) {
  const parsed = PatientRequest.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Bad request" }, { status: 400 });

  const { personaId, scenarioId, messages, state } = parsed.data;
  const persona = getPersona(personaId);
  const scenario = getScenario(scenarioId);
  if (!persona || !scenario) return Response.json({ error: "Unknown patient or scenario" }, { status: 400 });
  if (messages.at(-1)?.role !== "clinician") {
    return Response.json({ error: "Last message has to be from the clinician" }, { status: 400 });
  }

  try {
    const { output } = await generateText({
      model: patientModel(),
      instructions: patientInstructions(persona, scenario, state),
      // The clinician is the "user" and the patient is the model.
      messages: messages.map((m) => ({
        role: m.role === "clinician" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      })),
      output: Output.object({ schema: PatientTurn }),
      maxOutputTokens: 2000,
      providerOptions: { openai: { reasoningEffort: PATIENT_REASONING, store: false } },
    });

    // Only keep ids that are real key points.
    const valid = new Set(scenario.keyPoints.map((k) => k.id));
    return Response.json({
      ...output,
      understood: [...new Set(output.understood.filter((id) => valid.has(id)))],
    });
  } catch (err) {
    return aiError(err, "patient");
  }
}
