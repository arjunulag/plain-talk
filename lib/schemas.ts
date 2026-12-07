import { z } from "zod";

// Limits so the public demo can't be used as a free chatbot.
export const MAX_TURNS = 24;
export const MAX_CHARS = 1500;

export const Message = z.object({
  role: z.enum(["clinician", "patient"]),
  text: z.string().min(1).max(MAX_CHARS),
});
export type Message = z.infer<typeof Message>;

export const HiddenState = z.object({
  understood: z.array(z.string()).max(20),
  misunderstandings: z.array(z.string().max(300)).max(20),
});
export type HiddenState = z.infer<typeof HiddenState>;

export const PatientRequest = z.object({
  personaId: z.string(),
  scenarioId: z.string(),
  messages: z.array(Message).min(1).max(MAX_TURNS * 2),
  state: HiddenState,
});

// What the patient model sends back every turn. `reply` is the only part
// the user sees during the session; the rest is the patient's private
// state, which gets revealed in the debrief.
export const PatientTurn = z.object({
  reply: z.string().describe("What you say out loud, in character. 1-3 short sentences."),
  understood: z
    .array(z.string())
    .describe("Ids of ALL key points you genuinely understand so far (cumulative, include earlier ones)."),
  misunderstandings: z
    .array(z.string())
    .describe("ALL wrong beliefs you currently hold, written from an outside observer's view, e.g. 'Thinks a positive test is good news'. Drop ones that got cleared up."),
  confused_by: z
    .array(z.string())
    .describe("Exact words or short phrases from the clinician's LAST message that you did not understand. Empty if none."),
  pretended: z
    .boolean()
    .describe("True if your reply signals you understood (yes / okay / nodding) when you actually did not."),
  feeling: z.enum(["calm", "nervous", "confused", "scared", "relieved", "overwhelmed", "upset"]),
});
export type PatientTurn = z.infer<typeof PatientTurn>;

export const DebriefRequest = z.object({
  personaId: z.string(),
  scenarioId: z.string(),
  messages: z.array(Message).min(2).max(MAX_TURNS * 2),
  state: HiddenState,
  pretendedCount: z.number().int().min(0).max(100),
  stats: z.object({
    avgGrade: z.number().nullable(),
    avgWpm: z.number().nullable(),
    jargon: z.array(z.string()).max(60),
    teachBack: z.number(),
    yesNoChecks: z.number(),
    talkShare: z.number(),
  }),
});

const Score = z.object({
  score: z.number().int().min(1).max(5),
  why: z.string().describe("One short sentence."),
});

export const Debrief = z.object({
  headline: z.string().describe("One honest sentence summing up how the conversation went."),
  scores: z.object({
    plain_language: Score,
    pacing_and_chunking: Score,
    checking_understanding: Score,
    empathy: Score,
    key_points_covered: Score,
  }),
  moments: z
    .array(
      z.object({
        quote: z.string().describe("Exact words the clinician said, copied from the transcript (can be trimmed)."),
        issue: z.string().describe("What went wrong for this patient, one or two sentences."),
        try_instead: z.string().describe("A rewrite in plain, warm English the patient would understand."),
      }),
    )
    .max(3),
  did_well: z.array(z.string()).max(2),
  next_time: z.string().describe("The single most useful thing to change next time."),
});
export type Debrief = z.infer<typeof Debrief>;
