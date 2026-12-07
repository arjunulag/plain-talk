import { describe, expect, it } from "vitest";
import {
  analyzeTurn,
  findFillers,
  findJargon,
  gradeLevel,
  isAffirmation,
  isTeachBack,
  isYesNoCheck,
  summarize,
  syllables,
} from "./analyze";

describe("syllables", () => {
  it("counts common words about right", () => {
    expect(syllables("cat")).toBe(1);
    expect(syllables("cancer")).toBe(2);
    expect(syllables("medicine")).toBe(3);
    expect(syllables("chemotherapy")).toBeGreaterThanOrEqual(4);
  });
});

describe("gradeLevel", () => {
  it("rates plain talk lower than clinical talk", () => {
    const plain = "We found cancer in your breast. It is small. It has not spread. We can treat it.";
    const clinical =
      "The pathology demonstrates an invasive ductal carcinoma with no evidence of lymphovascular invasion, and the sentinel lymph node evaluation will determine adjuvant therapy.";
    const a = gradeLevel(plain)!;
    const b = gradeLevel(clinical)!;
    expect(a).toBeLessThan(6);
    expect(b).toBeGreaterThan(14);
  });

  it("returns null for tiny turns", () => {
    expect(gradeLevel("Hi there.")).toBeNull();
  });
});

describe("findJargon", () => {
  it("finds terms and prefers the longest match", () => {
    const hits = findJargon("The biopsy showed it reached two lymph nodes, so we'd start chemotherapy.");
    expect(hits.map((h) => h.entry.term)).toEqual(["biopsy", "lymph nodes", "chemotherapy"]);
  });

  it("flags positive/negative because patients flip them", () => {
    const hits = findJargon("Your BRCA2 test came back positive.");
    expect(hits.map((h) => h.entry.term)).toEqual(["BRCA2", "positive"]);
    expect(hits[1].entry.note).toMatch(/good news/);
  });

  it("doesn't match inside other words", () => {
    expect(findJargon("transport passport report")).toHaveLength(0);
  });
});

describe("checks for understanding", () => {
  it("tells teach-back apart from yes/no checks", () => {
    expect(isTeachBack("Can you tell me in your own words what we talked about?")).toBe(true);
    expect(isTeachBack("What will you tell your daughter tonight?")).toBe(true);
    expect(isYesNoCheck("Does that make sense?")).toBe(true);
    expect(isYesNoCheck("Any questions?")).toBe(true);
    expect(isYesNoCheck("Can you tell me in your own words, does that make sense?")).toBe(false);
  });

  it("spots polite short yeses", () => {
    expect(isAffirmation("Yes, okay doctor.")).toBe(true);
    expect(isAffirmation("Sí, sí.")).toBe(true);
    expect(isAffirmation("Yes but what does stage mean? I don't know this word, can you say again please?")).toBe(false);
  });
});

describe("fillers", () => {
  it("catches fillers", () => {
    expect(findFillers("Um, so basically it's, uh, kind of small")).toEqual(["um", "basically", "uh", "kind of"]);
  });
});

describe("analyzeTurn + summarize", () => {
  it("computes wpm only for real spoken turns", () => {
    const text = "We found a small cancer in your breast and we caught it early";
    expect(analyzeTurn(text, 6000).wpm).toBe(130);
    expect(analyzeTurn(text).wpm).toBeNull();
  });

  it("rolls turns into a session", () => {
    const t1 = "The biopsy was positive for carcinoma. Does that make sense?";
    const t2 = "Can you tell me in your own words what the biopsy showed?";
    const s = summarize(
      [
        { text: t1, stats: analyzeTurn(t1, 5000) },
        { text: t2, stats: analyzeTurn(t2) },
      ],
      ["Yes, okay.", "It is good news? Positive?"],
    );
    expect(s.turns).toBe(2);
    expect(s.jargon.find((j) => j.term === "biopsy")?.count).toBe(2);
    expect(s.teachBack).toBe(1);
    expect(s.yesNoChecks).toBe(1);
    expect(s.patientAffirmations).toBe(1);
    expect(s.talkShare).toBeGreaterThan(0.5);
  });
});
