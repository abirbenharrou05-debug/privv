import { anonymize, deanonymize } from "./anonymizer.js";
import { cloudModel } from "./firebase.js";

document.querySelector("#app").innerHTML = `
  <h1>PRIVV</h1>
  <p>Your sensitive data never leaves your device.</p>
  <textarea id="input" rows="6" cols="70">Write a short professional email to Karim Alaoui (karim@mail.com, +212 6 12 34 56 78) to confirm our meeting tomorrow at INPT.</textarea><br>
  <p>Extra words to mask (comma-separated):<br>
  <input id="extra" size="60" placeholder="e.g. INPT, Barid Bank"></p>
  <label><input type="checkbox" id="auto" checked> Automatic name detection</label><br><br>
  <button id="go">Send to AI privately</button>
  <p id="status"></p>
  <h3>1. What is sent to the cloud</h3><pre id="anon"></pre>
  <h3>2. Raw cloud response</h3><pre id="raw"></pre>
  <h3>3. Restored response (on your device)</h3><pre id="final"></pre>
  <h3>Mapping table (stays on your device)</h3><pre id="map"></pre>`;

const $ = (id) => document.querySelector(id);

const INSTRUCTION =
  "The text below contains bracketed markers such as [EMAIL_1] or [NAME_1]. " +
  "Copy them exactly as they are in your answer. Do not change them or guess what they stand for.\n\n";

$("#go").addEventListener("click", async () => {
  const text = $("#input").value;
  const extra = $("#extra").value.split(",").map((s) => s.trim()).filter(Boolean);

  // 1. Local anonymization: only `anonymized` leaves the device
  const { anonymized, mapping } = anonymize(text, { extra, auto: $("#auto").checked });
  $("#anon").textContent = anonymized;
  $("#map").textContent = JSON.stringify(mapping, null, 2);
  $("#raw").textContent = "";
  $("#final").textContent = "";
  $("#status").textContent = "Sending anonymized text to the cloud...";

  try {
    // 2. Cloud call with anonymized text only
    const result = await cloudModel.generateContent(INSTRUCTION + anonymized);
    const raw = result.response.text();
    $("#raw").textContent = raw;

    // 3. Local restoration
    $("#final").textContent = deanonymize(raw, mapping);
    $("#status").textContent = "Done.";
  } catch (e) {
    $("#status").textContent = "Error: " + e.message;
  }
});