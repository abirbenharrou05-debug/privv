import { anonymize, deanonymize } from "./anonymizer.js";
import { cloudModel } from "./firebase.js";

document.querySelector("#app").innerHTML = `
  <h1>PRIVV</h1>
  <p>Vos données sensibles restent sur votre appareil.</p>
  <textarea id="input" rows="6" cols="70">Écris un court e-mail professionnel pour Karim (karim@mail.com, +212 6 12 34 56 78) afin de confirmer notre rendez-vous de demain.</textarea><br>
  <button id="go">Envoyer à l'IA en toute confidentialité</button>
  <p id="status"></p>
  <h3>1. Ce qui est envoyé au cloud</h3><pre id="anon"></pre>
  <h3>2. Réponse brute du cloud</h3><pre id="raw"></pre>
  <h3>3. Réponse restaurée (en local)</h3><pre id="final"></pre>
  <h3>Table de correspondance (reste en local)</h3><pre id="map"></pre>`;

const $ = (id) => document.querySelector(id);

const CONSIGNE =
  "Le texte ci-dessous contient des marqueurs entre crochets, comme [EMAIL_1] ou [TEL_1]. " +
  "Recopie-les exactement tels quels dans ta réponse, sans les modifier ni deviner leur contenu.\n\n";

$("#go").addEventListener("click", async () => {
  const text = $("#input").value;

  // 1. Anonymisation en local : seul `anonymized` quittera l'appareil
  const { anonymized, mapping } = anonymize(text);
  $("#anon").textContent = anonymized;
  $("#map").textContent = JSON.stringify(mapping, null, 2);
  $("#raw").textContent = "";
  $("#final").textContent = "";
  $("#status").textContent = "Envoi du texte anonymisé au cloud...";

  try {
    // 2. Appel au cloud avec le texte anonymisé uniquement
    const result = await cloudModel.generateContent(CONSIGNE + anonymized);
    const raw = result.response.text();
    $("#raw").textContent = raw;

    // 3. Restauration en local
    $("#final").textContent = deanonymize(raw, mapping);
    $("#status").textContent = "Terminé.";
  } catch (e) {
    $("#status").textContent = "Erreur : " + e.message;
  }
});