import { detectLocale } from "./shared/panel-i18n.mjs";

const MESSAGES = {
  en: {
    eyebrow: "Chrome DevTools Extension",
    title: "DevSniff works inside DevTools",
    copy:
      "Clicking the toolbar icon opens this helper. The real DevSniff panel appears inside Chrome DevTools.",
    stepsTitle: "How to open it",
    steps: [
      "Open any website or your local app.",
      "Open Chrome DevTools with F12 or right click > Inspect.",
      "Click the DevSniff tab inside DevTools.",
    ],
    noteTitle: "Why nothing happened on click",
    noteCopy:
      "This extension is built as a DevTools extension, not as a popup app. Its main interface lives in the DevTools panel.",
  },
  fr: {
    eyebrow: "Extension Chrome DevTools",
    title: "DevSniff fonctionne dans les DevTools",
    copy:
      "Le clic sur l'icône ouvre cette aide. Le vrai panneau DevSniff apparaît à l'intérieur des DevTools de Chrome.",
    stepsTitle: "Comment l'ouvrir",
    steps: [
      "Ouvre un site web ou ton app locale.",
      "Ouvre les DevTools avec F12 ou clic droit > Inspecter.",
      "Clique sur l'onglet DevSniff dans les DevTools.",
    ],
    noteTitle: "Pourquoi rien ne se passait au clic",
    noteCopy:
      "Cette extension est construite comme une extension DevTools, pas comme une popup classique. Son interface principale vit dans le panneau DevTools.",
  },
};

const locale = detectLocale();
const messages = MESSAGES[locale] ?? MESSAGES.en;

document.documentElement.lang = locale;
document.getElementById("eyebrow").textContent = messages.eyebrow;
document.getElementById("title").textContent = messages.title;
document.getElementById("copy").textContent = messages.copy;
document.getElementById("steps-title").textContent = messages.stepsTitle;
document.getElementById("note-title").textContent = messages.noteTitle;
document.getElementById("note-copy").textContent = messages.noteCopy;

const stepsList = document.getElementById("steps-list");

for (const step of messages.steps) {
  const item = document.createElement("li");
  item.textContent = step;
  stepsList.appendChild(item);
}
