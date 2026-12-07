// Medical words that trip people up, with what you could say instead.
// I started from the terms that kept showing up in the patient-communication
// papers I read for my LEP project and added the oncology ones I know from
// my own research. `note` is for the sneaky ones (like "positive").

export type JargonEntry = {
  term: string;
  plain: string;
  note?: string;
};

export const JARGON: JargonEntry[] = [
  { term: "malignant", plain: "cancer" },
  { term: "malignancy", plain: "cancer" },
  { term: "benign", plain: "not cancer" },
  { term: "carcinoma", plain: "a type of cancer" },
  { term: "adenocarcinoma", plain: "a type of cancer" },
  { term: "neoplasm", plain: "growth / tumor" },
  { term: "lesion", plain: "spot" },
  { term: "sigmoid", plain: "the last part of the large intestine" },
  { term: "colorectal", plain: "of the large intestine" },
  { term: "differentiated", plain: "how normal the cells look" },
  { term: "no evidence of", plain: "we did not see any", note: "Patients often only catch the scary noun at the end." },
  { term: "metastasis", plain: "cancer that has spread" },
  { term: "metastases", plain: "places the cancer has spread" },
  { term: "metastatic", plain: "has spread to other parts of the body" },
  { term: "metastasized", plain: "spread" },
  { term: "in situ", plain: "has not spread past where it started" },
  { term: "invasive", plain: "has grown into nearby tissue", note: "Sounds scary and vague. Say what it means." },
  { term: "biopsy", plain: "a small piece of tissue we took to test" },
  { term: "pathology", plain: "the lab test of the tissue" },
  { term: "oncologist", plain: "cancer doctor" },
  { term: "oncology", plain: "cancer care" },
  { term: "prognosis", plain: "what we expect will happen" },
  { term: "staging", plain: "how big it is and if it spread" },
  { term: "margins", plain: "the edges of what was removed" },
  { term: "lymph node", plain: "small glands that fight infection" },
  { term: "lymph nodes", plain: "small glands that fight infection" },
  { term: "lumpectomy", plain: "surgery to take out the lump only" },
  { term: "mastectomy", plain: "surgery to remove the breast" },
  { term: "resection", plain: "surgery to remove it" },
  { term: "chemotherapy", plain: "strong medicine that kills cancer cells" },
  { term: "radiation therapy", plain: "treatment with strong x-ray beams" },
  { term: "immunotherapy", plain: "medicine that helps your body fight cancer" },
  { term: "adjuvant", plain: "extra treatment after surgery" },
  { term: "neoadjuvant", plain: "treatment before surgery" },
  { term: "regimen", plain: "treatment plan" },
  { term: "infusion", plain: "medicine through a tube into your vein" },
  { term: "intravenous", plain: "through a vein" },
  { term: "port", plain: "a small device under the skin for medicine", note: "Means something totally different in everyday English." },
  { term: "adverse", plain: "bad" },
  { term: "neutropenia", plain: "low infection-fighting cells" },
  { term: "immunocompromised", plain: "your body can't fight germs as well" },
  { term: "nausea", plain: "feeling like you will throw up" },
  { term: "fatigue", plain: "feeling very tired" },
  { term: "alopecia", plain: "hair loss" },
  { term: "remission", plain: "no signs of cancer right now" },
  { term: "recurrence", plain: "the cancer comes back" },
  { term: "palliative", plain: "care to help you feel better" },
  { term: "hospice", plain: "care at the end of life" },
  { term: "contraindicated", plain: "not safe for you" },
  { term: "unremarkable", plain: "normal" },
  { term: "positive", plain: "we found it", note: "To patients 'positive' sounds like good news. A positive cancer or gene test usually isn't." },
  { term: "negative", plain: "we did not find it", note: "A negative test is usually good news. People often hear the opposite." },
  { term: "germline", plain: "something you were born with that can run in families" },
  { term: "hereditary", plain: "runs in families" },
  { term: "variant", plain: "a change in a gene" },
  { term: "mutation", plain: "a change in a gene" },
  { term: "pathogenic", plain: "causes disease" },
  { term: "BRCA1", plain: "a gene that helps protect against some cancers", note: "Say what the gene does before you name it." },
  { term: "BRCA2", plain: "a gene that helps protect against some cancers", note: "Say what the gene does before you name it." },
  { term: "PARP inhibitor", plain: "a pill that works well on cancers with this gene change" },
  { term: "risk-reducing", plain: "lowers the chance of cancer" },
  { term: "prophylactic", plain: "to prevent it" },
  { term: "mammogram", plain: "x-ray of the breast" },
  { term: "MRI", plain: "pictures of the inside of your body from a big machine" },
  { term: "CT scan", plain: "detailed x-ray pictures" },
  { term: "PET scan", plain: "a scan that shows where cancer might be" },
  { term: "contrast", plain: "a dye that makes the pictures clearer" },
  { term: "NPO", plain: "nothing to eat or drink" },
  { term: "prior authorization", plain: "insurance has to say yes first" },
  { term: "efficacy", plain: "how well it works" },
  { term: "asymptomatic", plain: "no symptoms" },
  { term: "acute", plain: "sudden" },
  { term: "chronic", plain: "long-lasting" },
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Longest terms first so "lymph nodes" wins over "lymph node" and
// "radiation therapy" doesn't get split up.
const SORTED = [...JARGON].sort((a, b) => b.term.length - a.term.length);

export const jargonRegex = () =>
  new RegExp(`(?<![\\w-])(${SORTED.map((j) => escape(j.term)).join("|")})(?![\\w-])`, "gi");

const BY_TERM = new Map(JARGON.map((j) => [j.term.toLowerCase(), j]));

export function lookupJargon(word: string): JargonEntry | undefined {
  return BY_TERM.get(word.toLowerCase());
}
