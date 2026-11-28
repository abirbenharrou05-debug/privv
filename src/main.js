import { cloudModel } from "./firebase.js";
import { anonymize, deanonymize } from "./anonymizer.js";

document.querySelector("#app").innerHTML = `
  <h1>PRIVV</h1>
  <textarea id="input" rows="6" cols="70">Contactez Karim à karim@mail.com ou au +212 6 12 34 56 78, CIN AB123456.</textarea><br>
  <button id="go">Anonymiser</button>
  <h3>Texte anonymisé (ce qui partirait au cloud)</h3>
  <pre id="anon"></pre>
  <h3>Table de correspondance (reste en local)</h3>
  <pre id="map"></pre>
  <h3>Texte restauré</h3>
  <pre id="back"></pre>
  <hr>
  <button id="testCloud">Tester le modèle cloud</button>
  <pre id="cloudOut"></pre>`;

document.querySelector("#go").addEventListener("click", () => {
  const text = document.querySelector("#input").value;
  const { anonymized, mapping } = anonymize(text);
  document.querySelector("#anon").textContent = anonymized;
  document.querySelector("#map").textContent = JSON.stringify(mapping, null, 2);
  document.querySelector("#back").textContent = deanonymize(anonymized, mapping);
});
document.querySelector("#testCloud").addEventListener("click", async () => {
  const out = document.querySelector("#cloudOut");
  out.textContent = "Appel en cours...";
  try {
    const r = await cloudModel.generateContent("Dis bonjour en une phrase.");
    out.textContent = r.response.text();
  } catch (e) {
    out.textContent = "Erreur : " + e.message;
  }
});