import "./style.css";
import { anonymize, deanonymize } from "./anonymizer.js";
import { cloudModel } from "./firebase.js";

const $ = (sel) => document.querySelector(sel);

document.querySelector("#app").innerHTML = `
<div class="wrap">
  <header>
    <h1>PRIVV</h1>
    <p>Your sensitive data never leaves your device: it is masked locally before anything is sent to the cloud.</p>
    <div class="badges">
      <span class="badge badge-ok">Masking runs on your device</span>
      <span class="badge badge-warn" id="engine">Detection engine: local rules</span>
      <span class="badge badge-info">Cloud sees anonymized text only</span>
    </div>
  </header>

  <div class="steps">
    <div class="step" id="step1">1. Mask sensitive data on-device</div>
    <div class="step" id="step2">2. Send anonymized text to the cloud</div>
    <div class="step" id="step3">3. Restore real values on-device</div>
  </div>

  <div id="error"></div>

  <div class="grid">
    <section class="card">
      <h2>Your prompt <small>(stays on your device)</small></h2>
      <textarea id="input">Write a short professional email to Karim Alaoui (karim@mail.com, +212 6 12 34 56 78) to confirm our meeting tomorrow at INPT.</textarea>
      <label for="extra">Extra words to mask (comma-separated)</label>
      <input type="text" id="extra" placeholder="e.g. INPT, Barid Bank">
      <div class="check"><input type="checkbox" id="auto" checked><span>Automatic name detection</span></div>
      <button id="go">Send to AI privately</button>
    </section>

    <section class="card">
      <h2>What the cloud receives</h2>
      <div class="out" id="anon"><span class="empty">Nothing sent yet.</span></div>
      <div class="stats" id="stats"></div>
    </section>
  </div>

  <div class="grid">
    <section class="card">
      <h2>Cloud response <small>(placeholders only)</small></h2>
      <div class="out" id="raw"><span class="empty">No response yet.</span></div>
    </section>
    <section class="card">
      <h2>Restored response <small>(real values, on your device)</small></h2>
      <div class="out" id="final"><span class="empty">No response yet.</span></div>
      <p><button class="secondary" id="copy">Copy restored response</button></p>
    </section>
  </div>

  <section class="card">
    <details>
      <summary>Mapping table (never leaves your device)</summary>
      <pre class="map" id="map">{}</pre>
    </details>
  </section>
</div>`;

const INSTRUCTION =
  "The text below contains bracketed markers such as [EMAIL_1] or [NAME_1]. " +
  "Copy them exactly as they are in your answer. Do not change them or guess what they stand for.\n\n";

// Escape HTML so user text can never inject markup
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Highlight placeholders such as [EMAIL_1] in already-escaped text
function highlightPlaceholders(escaped) {
  return escaped.replace(/\[([A-Z]+)_(\d+)\]/g, (m, type) => `<span class="ph ph-${type}">${m}</span>`);
}

// Highlight the real values that were put back
function highlightRestored(raw, mapping) {
  let html = esc(raw);
  for (const [placeholder, value] of Object.entries(mapping)) {
    html = html.split(placeholder).join(`<mark class="restored">${esc(value)}</mark>`);
  }
  return html;
}

function setSteps(active) {
  // active: 0 = idle, 1..3 = that step is running, 4 = all done
  [1, 2, 3].forEach((n) => {
    const el = $("#step" + n);
    el.className = "step" + (n < active ? " done" : n === active ? " running" : "");
  });
}

function showStats(mapping) {
  const counts = {};
  for (const key of Object.keys(mapping)) {
    const type = key.slice(1, key.lastIndexOf("_"));
    counts[type] = (counts[type] || 0) + 1;
  }
  const total = Object.keys(mapping).length;
  $("#stats").innerHTML =
    `<strong>${total} item${total === 1 ? "" : "s"} masked</strong>` +
    Object.entries(counts).map(([t, c]) => `<span class="chip">${esc(t)}: ${c}</span>`).join("");
}

function showError(msg) {
  $("#error").innerHTML = msg ? `<div class="error">${esc(msg)}</div>` : "";
}

$("#copy").addEventListener("click", async () => {
  const text = $("#final").textContent;
  try { await navigator.clipboard.writeText(text); $("#copy").textContent = "Copied!"; }
  catch { $("#copy").textContent = "Copy failed"; }
  setTimeout(() => ($("#copy").textContent = "Copy restored response"), 1500);
});

$("#go").addEventListener("click", async () => {
  const button = $("#go");
  const text = $("#input").value;
  const extra = $("#extra").value.split(",").map((s) => s.trim()).filter(Boolean);
  showError("");
  button.disabled = true;
  $("#raw").innerHTML = '<span class="empty">Waiting for the cloud...</span>';
  $("#final").innerHTML = '<span class="empty">Waiting for the cloud...</span>';

  // Step 1: local masking
  setSteps(1);
  const { anonymized, mapping } = anonymize(text, { extra, auto: $("#auto").checked });
  $("#anon").innerHTML = highlightPlaceholders(esc(anonymized));
  $("#map").textContent = JSON.stringify(mapping, null, 2);
  showStats(mapping);

  try {
    // Step 2: only the anonymized text goes to the cloud
    setSteps(2);
    const result = await cloudModel.generateContent(INSTRUCTION + anonymized);
    const raw = result.response.text();
    $("#raw").innerHTML = highlightPlaceholders(esc(raw));

    // Step 3: local restoration
    setSteps(3);
    $("#final").innerHTML = highlightRestored(deanonymize(raw, mapping) === raw ? raw : raw, mapping);
    setSteps(4);
  } catch (e) {
    setSteps(0);
    showError("Error: " + e.message);
    $("#raw").innerHTML = '<span class="empty">No response.</span>';
    $("#final").innerHTML = '<span class="empty">No response.</span>';
  } finally {
    button.disabled = false;
  }
});