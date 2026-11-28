// Types de données détectés (du plus spécifique au plus général)
const PATTERNS = [
  ["EMAIL", /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi],
  ["URL",   /https?:\/\/[^\s]+/gi],
  ["IBAN",  /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){4,7}\b/g],
  ["RIB",   /\b\d{24}\b/g],
  ["CARTE", /\b(?:\d[ -]?){13,16}\b/g],
  ["TEL",   /(?:\+212|00212|0)[\s.-]?[5-7](?:[\s.-]?\d{2}){4}/g],
  ["CIN",   /\b[A-Z]{1,2}\d{5,6}\b/g],
];

export function anonymize(text) {
  const mapping = {};   // placeholder -> valeur originale (reste en local)
  const reverse = {};   // valeur originale -> placeholder
  const counters = {};
  let result = text;

  for (const [type, regex] of PATTERNS) {
    result = result.replace(regex, (match) => {
      const value = match.trim();
      if (reverse[value]) return reverse[value];
      counters[type] = (counters[type] || 0) + 1;
      const placeholder = `[${type}_${counters[type]}]`;
      mapping[placeholder] = value;
      reverse[value] = placeholder;
      return placeholder;
    });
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