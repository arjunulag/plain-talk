# Plain Talk

Practice explaining hard medical news to a patient who doesn't speak much English, and find out what they actually understood.

**Live demo:** https://plain-talk-delta.vercel.app

![A real debrief: the patient's teach-back showed he missed the part about his kids](public/debrief.jpeg)

## Why I made this

I co-wrote a paper in *BJC Reports* about disparities in cancer care for patients with limited English proficiency (LEP). After working on it, the thing I kept coming back to wasn't the numbers. It was the conversation in the exam room. The doctor explains, the patient says "yes, okay," and everyone leaves thinking it went fine. A lot of the time the patient didn't follow most of it. They were just being polite, or didn't want to waste the doctor's time.

That's a communication problem, and communication is something you can practice. There are already AI roleplay tools for practicing interviews and sales calls, so I wanted to try one for a conversation where getting it wrong actually hurts someone.

The patients are based on communities near where I live. Spanish, Vietnamese and Somali are some of the most common languages in King County besides English, so there's Rosa in Burien, Mr. Nguyễn in the Rainier Valley and Hodan in Tukwila. They're made up, but I tried to write them as real people and not stereotypes. Each of them has their own reason for not telling you they're lost.

## How it works

You pick a patient and a scenario (a colon cancer biopsy result, a BRCA2 genetic test, or starting chemo), then you just talk to them. I picked BRCA2 because I've spent a lot of time on homologous recombination deficiency in my research. It's also a really good example of "positive" meaning the opposite of what patients think.

There are three parts:

**1. The patient.** Each turn goes to a small, fast OpenAI model (`gpt-6-luna`, with reasoning turned off so it replies in about a second) that plays the patient. The trick is that it doesn't just return a reply. It returns structured output with:

- what it says out loud
- which of the scenario's key points it *genuinely* understands so far
- any wrong beliefs it has picked up ("thinks a positive test is good news")
- the exact words that lost it
- whether it just said "yes" without understanding

You only see the reply during the conversation. The rest stays hidden until the end, which is basically what happens in real life.

**2. The live coach.** This part has no AI at all. It's deterministic text analysis that runs in the browser on every turn (`lib/analyze.ts`):

- **Pace** in words per minute, from the speech recognizer's timing
- **Reading grade level** (Flesch-Kincaid) for each thing you say. Patient materials are supposed to be around 6th grade.
- **Jargon** from a list of about 70 medical terms (`lib/jargon.ts`), each with a plain-English swap. Hovering over an underlined word shows it. Some of them, like "positive", "negative" and "port", also have a note explaining why they're traps.
- **Teach-back vs. "does that make sense?"** Teach-back means asking the patient to explain it back in their own words, and it's the thing that actually works. "Does that make sense?" almost always gets a yes, so they're counted separately.
- Filler words and how much of the talking you're doing

I kept this part rule-based on purpose. It's instant, it's free, and it can't make things up.

**3. The debrief.** At the end you see how many key points the patient really got, what they walked out believing, and every moment they said yes without understanding. Then a bigger model (`gpt-6.1-terra`) reads the transcript plus the hidden state and the stats, and grades you on a rubric. It also picks out up to 3 specific things you said and rewrites them in plain English.

## Running it

You need Node 22+.

```bash
npm install
npm run dev
```

You'll need an OpenAI API key in `.env.local`:

```
OPENAI_API_KEY=sk-...
```

You can swap models with `PATIENT_MODEL` and `COACH_MODEL` (see `.env.example`). A whole practice session costs me around a few cents, almost all of it the debrief.

Speech uses the browser's built-in speech recognition, so the mic works best in Chrome or Edge. You can always just type, but typed turns don't get a pace score.

Tests for the analysis code:

```bash
npx vitest run
```

## Stuff I'd do next / known issues

- Chrome's speech recognizer quietly drops a lot of "um"s, so filler counts are low when you talk. Getting real filler detection would mean doing my own transcription with word timestamps.
- Flesch-Kincaid is a pretty blunt tool. It's built for written text and it hates long words even when they're common ones. I'd like to try a readability score trained on actual patient conversations.
- The pace target (90 to 130 wpm) is my own pick. "Slow down" is the most common advice for talking with LEP patients, but I couldn't find one agreed-on number.
- Everything is in English. A version where you work *with* an interpreter (and practice talking to the patient instead of to the interpreter) would be cool.
- I want to check whether the hidden "understood" state matches what a human grader would say. My plan is to hand-label some transcripts and see how often they agree.

This is a practice tool, not medical advice. In a real visit you should always offer a qualified medical interpreter.

Built by Arjun Ulag.
