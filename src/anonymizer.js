const PATTERNS = [
  ["EMAIL", /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi],
  ["URL",   /https?:\/\/[^\s]+/gi],
  ["IBAN",  /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){4,7}\b/g],
  ["RIB",   /\b\d{24}\b/g],
  ["CARTE", /\b(?:\d[ -]?){13,16}\b/g],
  ["TEL",   /(?:\+212|00212|0)[\s.-]?[5-7](?:[\s.-]?\d{2}){4}/g],
  ["CIN",   /\b[A-Z]{1,2}\d{5,6}\b/g],
];

// Mots qui prennent une majuscule sans être des noms
const MOTS_COMMUNS = new Set([
  "bonjour", "bonsoir", "cordialement", "objet", "merci", "monsieur",
  "madame", "mademoiselle", "cher", "chère", "docteur", "professeur",
  "hello", "hi", "dear", "subject", "regards", "sincerely", "thanks",
  "thank", "best", "mr", "mrs", "ms", "dr", "prof",
]);

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Détecte les mots à majuscule qui ne sont pas en début de phrase
function detectNames(text) {
  const found = new Set();
  const re = /(?<!\p{L})\p{Lu}[\p{Ll}'’-]{2,}(?!\p{L})/gu;
  let m;
  while ((m = re.exec(text)) !== null) {
    const before = text.slice(0, m.index);
    const debutDePhrase = /(^|[.!?:]\s+|\n\s*)$/.test(before);
    if (!debutDePhrase && !MOTS_COMMUNS.has(m[0].toLowerCase())) found.add(m[0]);
  }
  return [...found];
}

export function anonymize(text, { extra = [], auto = true } = {}) {
  const mapping = {};   // placeholder -> valeur originale (reste en local)
  const reverse = {};   // valeur originale -> placeholder
  const counters = {};
  let result = text;

  const register = (type, value) => {
    if (reverse[value]) return reverse[value];
    counters[type] = (counters[type] || 0) + 1;
    const placeholder = `[${type}_${counters[type]}]`;
    mapping[placeholder] = value;
    reverse[value] = placeholder;
    return placeholder;
  };

  // 1. Données structurées (regex)
  for (const [type, regex] of PATTERNS) {
    result = result.replace(regex, (match) => register(type, match.trim()));
  }

  // 2. Noms : détection automatique + mots ajoutés par l'utilisateur
  const names = [...new Set([...extra, ...(auto ? detectNames(result) : [])])]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  for (const name of names) {
    const re = new RegExp(`(?<!\\p{L})${escapeRegExp(name)}(?!\\p{L})`, "gu");
    result = result.replace(re, () => register("NAME", name));
  }

  return { anonymized: result, mapping };
}

export function deanonymize(text, mapping) {
  let result = text;
  for (const [placeholder, value] of Object.entries(mapping)) {
    result = result.split(placeholder).join(value);
  }
  return result;
}