import type { TurnStats } from "@/lib/analyze";
import type { PatientTurn } from "@/lib/schemas";

export type ClinicianTurn = { role: "clinician"; text: string; stats: TurnStats; durationMs: number | null };
export type PatientReply = { role: "patient"; text: string; patient: PatientTurn };
export type Turn = ClinicianTurn | PatientReply;
