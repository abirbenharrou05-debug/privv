import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getAI, getGenerativeModel, GoogleAIBackend , InferenceMode } from "firebase/ai";

const firebaseConfig = {
  apiKey: "AIzaSyAqiKDlBOmo02c4A378sz_2_NOclERPnts",
  authDomain: "privv-e4604.firebaseapp.com",
  projectId: "privv-e4604",
  storageBucket: "privv-e4604.firebasestorage.app",
  messagingSenderId: "1095451186437",
  appId: "1:1095451186437:web:c9796926d2c19fff93536c"
};

const app = initializeApp(firebaseConfig);


if (location.hostname === "localhost") {
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}


initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider("6LfIdzkuAAAAABTrwc5Ge8QEbbdVyjj0KzgMfc5M"),
  isTokenAutoRefreshEnabled: true,
});

const ai = getAI(app, { backend: new GoogleAIBackend() });

// Modèle cloud : le nom peut changer, voir la note plus bas


export const cloudModel = getGenerativeModel(ai, {
  mode: InferenceMode.PREFER_ON_DEVICE,
  model: "gemini-3.5-flash-lite",
});