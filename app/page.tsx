import { Studio } from "@/components/Studio";

const REPO_URL = "https://github.com/arjunulag/plain-talk";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Studio
        intro={
          <>
            <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 font-serif text-sm font-bold text-white">
                  P
                </div>
                <span className="font-semibold tracking-tight">Plain Talk</span>
              </div>
              <a href={REPO_URL} className="text-sm text-stone-500 hover:text-stone-900">
                GitHub ↗
              </a>
            </header>

            <section className="mx-auto max-w-5xl px-5 pt-10 pb-14 sm:pt-16">
              <div className="text-sm font-medium text-teal-700">AI roleplay for clinicians · made in Seattle</div>
              <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight sm:text-6xl">
                &ldquo;Does that make sense?&rdquo;
                <br />
                <span className="text-stone-400">&ldquo;Yes, okay.&rdquo;</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone-600">
                That exchange happens all the time with patients who have limited English, and it usually means nothing.
                Plain Talk lets you practice explaining hard medical news to an AI patient. A live coach tracks your
                pace, jargon and reading level while you talk. At the end you see what the patient{" "}
                <em>actually</em> understood.
              </p>
              <a
                href="#practice"
                className="mt-8 inline-block rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-700"
              >
                Try it, takes about 5 minutes ↓
              </a>

              <div className="mt-14 grid gap-4 sm:grid-cols-3">
                {[
                  ["1 · Talk", "Use your mic like a real visit (or type). The patient answers in character, at their real English level."],
                  ["2 · Get coached live", "Pace, reading grade, jargon with plain-English swaps, filler words, and whether you're using teach-back."],
                  ["3 · See the truth", "The patient keeps a private record of what they really understood. The debrief shows it, plus specific rewrites."],
                ].map(([t, d]) => (
                  <div key={t} className="rounded-2xl border border-stone-200 bg-white p-5">
                    <div className="font-semibold">{t}</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{d}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        }
        outro={
          <>
            <section className="border-t border-stone-200 bg-white">
              <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 md:grid-cols-[1fr_1.3fr]">
                <h2 className="font-serif text-3xl leading-tight tracking-tight">Why I built this</h2>
                <div className="space-y-4 leading-relaxed text-stone-700">
                  <p>
                    I co-wrote a paper in <em>BJC Reports</em> on cancer care disparities for patients with limited
                    English proficiency. The part I kept thinking about afterward was the conversation itself. A lot of the gap
                    comes down to a doctor explaining something, the patient nodding, and both of them leaving
                    thinking it went fine.
                  </p>
                  <p>
                    That&apos;s a communication problem, and communication is a skill you can practice. There are AI
                    roleplay tools for sales calls and interviews. I wanted to see what one looks like for one of the
                    highest-stakes conversations there is. The patients are based on the communities around me in King County:
                    Spanish, Vietnamese and Somali speakers in Burien, the Rainier Valley and Tukwila.
                  </p>
                  <p className="text-sm text-stone-500">
                    A real visit should always offer a qualified medical interpreter. This isn&apos;t a replacement for one.
                    Plain language, chunking and teach-back matter with or without an interpreter, and plenty of
                    patients turn one down.
                  </p>
                </div>
              </div>
            </section>
            <footer className="mx-auto max-w-5xl px-5 py-8 text-xs text-stone-400">
              Built by Arjun Ulag. Not affiliated with any health system. Practice tool, not medical advice.
            </footer>
          </>
        }
      />
    </div>
  );
}
