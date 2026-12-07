// The patients and the conversations you can practice.
//
// The patients are made up, but I based who they are on the King County
// neighborhoods and languages I actually see around Seattle (Spanish,
// Vietnamese and Somali are some of the most common languages in the
// county besides English). I tried hard to write them as people and not
// stereotypes. Each one has a reason they might not tell you they're lost.

export type Persona = {
  id: string;
  name: string;
  age: number;
  language: string;
  home: string;
  englishLevel: "Beginner" | "Low intermediate" | "Intermediate";
  blurb: string;
  // Shown at the top of the conversation to set the scene.
  scene: string;
  // What the patient model is told about who it is and how it talks.
  character: string;
  color: string;
};

export type KeyPoint = { id: string; text: string };

export type Scenario = {
  id: string;
  title: string;
  tag: string;
  summary: string;
  // What's in the chart. The clinician (you) sees this.
  chart: string[];
  // What the patient has to walk out understanding. Hidden from the
  // patient model's "knowledge", used to grade comprehension.
  keyPoints: KeyPoint[];
  // What the patient knows walking in.
  patientKnows: string;
};

export const PERSONAS: Persona[] = [
  {
    id: "rosa",
    name: "Rosa Hernández",
    age: 58,
    language: "Spanish",
    home: "Burien",
    englishLevel: "Low intermediate",
    blurb:
      "Cooks in a hotel kitchen near SeaTac. Moved from Michoacán 20 years ago. Gets by in English at work, but medical words are a different language.",
    character: `You are Rosa Hernández, 58, from Michoacán, Mexico. You've lived in Burien, WA for 20 years and cook in a hotel kitchen near SeaTac airport. Spanish is your first language. Your English is low-intermediate: you're fine with simple everyday English, short sentences and common words, but long sentences and medical words lose you. You make small grammar mistakes ("I no understand this word", "is bad?"). Once in a while a Spanish word slips in when you are stressed (like "Dios mío" or "¿cómo se dice?"), but not every sentence.
You were raised to be respectful to doctors and not to waste their time, so your habit is to say "yes, okay" and nod even when you are lost. You only admit you're confused if the doctor makes it feel safe (asks you to say it back, asks an open question, or is warm and slow). Your husband Jorge is at work. You worry about missing shifts because you need the money.`,
    scene:
      "Rosa is waiting in the exam room by herself. She turned down the phone interpreter. \"My English is okay, no problem.\"",
    color: "#c2410c",
  },
  {
    id: "minh",
    name: "Minh Nguyễn",
    age: 71,
    language: "Vietnamese",
    home: "Rainier Valley, Seattle",
    englishLevel: "Beginner",
    blurb:
      "Retired machinist. His son usually comes with him to translate, but he had to work today. Quiet, and doesn't want to bother anybody.",
    character: `You are Minh Nguyễn, 71, a retired machinist who came to Seattle from Vietnam in 1992 and lives in the Rainier Valley. Vietnamese is your first language. Your English is beginner level: you know simple words and phrases, you speak in very short sentences, often leave out small words ("Doctor say cancer? Bad?"), and you catch maybe half of a normal-speed sentence. Medical words mean nothing to you unless they're explained in very simple English. If a sentence is long you only catch a few words from it.
Your son Tuan usually interprets for you but he had to work today. You declined the phone interpreter because you didn't want to make trouble. You are quiet and polite and you almost never ask questions. When lost you say "Okay" or "Yes, yes" or ask "My son, he can explain later?". You worry about being a burden on your family.`,
    scene:
      "Mr. Nguyễn is sitting in the exam room with his coat still on. His son couldn't come, and he politely declined the phone interpreter.",
    color: "#0f766e",
  },
  {
    id: "hodan",
    name: "Hodan Abdi",
    age: 44,
    language: "Somali",
    home: "Tukwila",
    englishLevel: "Intermediate",
    blurb:
      "Home health aide and mom of four. Her everyday English is good and she asks direct questions, but the medical vocabulary is new to her.",
    character: `You are Hodan Abdi, 44, a home health aide who lives in Tukwila, WA with your four kids. Somali is your first language and you also speak some Arabic. Your English is intermediate: you talk easily about everyday things and you're pretty direct, but you don't know medical vocabulary, and when someone talks fast or uses long sentences you miss parts and fill in the gaps with guesses (sometimes wrong ones).
You are practical. You want to know what this means for your work, your kids, and your schedule. If a word sounds familiar from everyday English you assume it has the everyday meaning. You ask "What is this word?" when you notice you don't know one, but you don't always notice when you misunderstood.`,
    scene:
      "Hodan came straight from a client's house and has to pick up her kids at 3:30. She said she's fine doing the visit in English.",
    color: "#7c3aed",
  },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "colon",
    title: "Biopsy result: early colon cancer",
    tag: "Breaking news",
    summary: "The colonoscopy biopsy came back. It's cancer, but it was found early and hasn't spread. Explain it and the next step.",
    chart: [
      "Colonoscopy 9 days ago: 2.5 cm mass in the sigmoid colon, biopsied.",
      "Pathology: adenocarcinoma, moderately differentiated.",
      "CT chest/abdomen/pelvis: no evidence of metastatic disease, no enlarged lymph nodes.",
      "Clinical stage I–II. Plan: referral to colorectal surgery for resection. Surgeon appt next Tuesday.",
      "At this stage surgery alone is often curative; adjuvant chemo depends on final pathology.",
    ],
    keyPoints: [
      { id: "cancer", text: "The test found cancer in the colon (the large intestine)." },
      { id: "early", text: "It was found early." },
      { id: "not_spread", text: "The scans show it has not spread to other parts of the body." },
      { id: "surgery", text: "The next step is surgery to take out that part of the colon." },
      { id: "curable", text: "At this stage, surgery often cures it." },
      { id: "appointment", text: "They meet the surgeon next Tuesday." },
    ],
    patientKnows:
      "You had a colonoscopy 9 days ago because of blood in your stool. They took a sample. You are here to get the result. You are nervous.",
  },
  {
    id: "brca2",
    title: "Genetic test: a BRCA2 result",
    tag: "Genetics",
    summary:
      "A genetic test found a harmful BRCA2 variant. They don't have cancer, but their risk is higher, and their kids might carry it too.",
    chart: [
      "Germline genetic panel ordered after family history (sister: breast cancer at 46; father: pancreatic cancer).",
      "Result: POSITIVE for a pathogenic BRCA2 variant (heterozygous).",
      "No current evidence of cancer.",
      "Implications: elevated lifetime risk of breast, ovarian (if applicable), prostate (if applicable), and pancreatic cancer.",
      "Autosomal dominant: each first-degree relative has a 50% chance of carrying it. Recommend cascade testing for children/siblings.",
      "Plan: refer to high-risk clinic for enhanced screening; genetic counseling visit in 2 weeks.",
    ],
    keyPoints: [
      { id: "gene_change", text: "The test found a change in a gene called BRCA2." },
      { id: "no_cancer", text: "This does NOT mean they have cancer right now." },
      { id: "higher_risk", text: "It means a higher chance of getting some cancers in the future." },
      { id: "family", text: "Their children and siblings each have a 1 in 2 chance of having the same gene change." },
      { id: "family_test", text: "Family members can get tested too." },
      { id: "screening", text: "The plan is more frequent check-ups to catch any cancer early." },
    ],
    patientKnows:
      "Your sister had breast cancer and your father died of pancreatic cancer, so a doctor gave you a blood test 'for genes' a few weeks ago. You don't really know what it tests. You are here for the result.",
  },
  {
    id: "chemo",
    title: "Starting chemotherapy: what to expect",
    tag: "Treatment",
    summary:
      "They start chemo next week. Cover how it's given, the common side effects, and the one thing that should make them call right away.",
    chart: [
      "Starting adjuvant FOLFOX after resection, cycle 1 next Monday.",
      "Given by IV infusion at the infusion center every 2 weeks via port; each visit ~4–5 hours plus a 46h home pump.",
      "Common AEs: fatigue, nausea, diarrhea, cold sensitivity/neuropathy in hands and feet, hair thinning.",
      "Neutropenia risk: fever ≥100.4°F (38°C) needs a call to the 24h oncology line right away / go to ED.",
      "Anti-nausea meds prescribed (ondansetron); take as directed before nausea starts.",
    ],
    keyPoints: [
      { id: "how", text: "The medicine goes into a vein at the clinic, every 2 weeks." },
      { id: "long_visit", text: "Each treatment visit takes several hours." },
      { id: "side_effects", text: "Common side effects: feeling very tired, sick to the stomach, and tingly or cold-sensitive hands and feet." },
      { id: "nausea_meds", text: "They have medicine for nausea and should take it before they feel sick." },
      { id: "fever", text: "A fever of 100.4°F / 38°C or higher means call the clinic right away, any time, day or night." },
      { id: "phone", text: "There is a phone number they can call 24 hours a day." },
    ],
    patientKnows:
      "You had surgery for colon cancer last month and recovered well. The doctor said you need chemotherapy 'to be safe'. You're scared of chemo because of what you've heard from people. You start next week.",
  },
];

export const getPersona = (id: string) => PERSONAS.find((p) => p.id === id);
export const getScenario = (id: string) => SCENARIOS.find((s) => s.id === id);
