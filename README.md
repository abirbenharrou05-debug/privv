# PRIVV: privacy-first AI prompts

PRIVV masks sensitive data **on your device** before a prompt is sent to a cloud AI model, then restores the real values in the answer, locally.

**Live demo:** (https://privv-ruddy.vercel.app/) 
**Video:** (https://vimeo.com/1251447209)

## The problem
People paste names, emails, phone numbers and ID numbers into AI assistants. That data then leaves their device.

## How it works
1. **Mask locally**: rule-based detectors (email, phone, IBAN/RIB, card, CIN, URL) and a name detector replace sensitive values with placeholders such as `[EMAIL_1]` or `[NAME_1]`.
2. **Send only anonymized text** to the model through Firebase AI Logic.
3. **Restore locally**: the placeholders in the answer are replaced with the original values. The mapping table never leaves the browser.

## How Firebase AI Logic is used
- `firebase/ai` (`getAI`, `getGenerativeModel`) calls Gemini from the web app.
- The hybrid inference mode lets the SDK use an on-device model when available and fall back to the cloud otherwise.
- Firebase App Check protects the AI endpoint (debug provider locally, reCAPTCHA Enterprise in production).

## Features
- On-device masking of emails, phone numbers (Moroccan formats included), IBAN/RIB, cards, CIN and URLs
- Name detection and a custom "extra words to mask" field
- Highlighted placeholders and a live count of masked items
- Step-by-step pipeline view (mask, send, restore)

## Run locally
```bash
git clone https://github.com/abirbenharrou05-debug/privv.git
cd privv
npm install
npm run dev
```
1. Create a Firebase project, enable **Firebase AI Logic** (Gemini Developer API) and register a web app.
2. Put your Firebase web config and your reCAPTCHA Enterprise site key in `src/firebase.js`.
3. Open the app on `localhost`, copy the **App Check debug token** printed in the browser console, and register it in Firebase Console > App Check > your app > Manage debug tokens.

## Limitations
- Name detection is heuristic (capitalized words), so some names can be missed and some words over-masked. Use the extra-words field for sigles and unusual names.
- Masking reduces exposure but is not a guarantee of anonymity.
- The on-device model only runs on compatible Chrome installations; otherwise PRIVV falls back to the cloud for the final answer, always on already-anonymized text.

## License
Apache 2.0
