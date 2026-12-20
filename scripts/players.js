import { GameData } from "./game-data.js";
import { draft, saveDraft, startGame } from "./setup.js";
import { getUrl } from "./url.js";
import { count } from "./labels.js";
const form = document.querySelector("#players-form");
const names = form.querySelector("#player-names");
const lead = form.querySelector("#first-lead");
const replace = document.querySelector("#replace");
const rounds = count(draft.cards.length, "\u0440\u0430\u0443\u043D\u0434", "\u0440\u0430\u0443\u043D\u0434\u0430", "\u0440\u0430\u0443\u043D\u0434\u043E\u0432");
const hand = draft.cards.every((n) => n === draft.cards[0]) ? count(draft.cards[0], "\u043A\u0430\u0440\u0442\u0430", "\u043A\u0430\u0440\u0442\u044B", "\u043A\u0430\u0440\u0442") : draft.cards.every((n, i) => n === draft.cards[0] + i) ? `\u043E\u0442 ${draft.cards[0]} \u0434\u043E ${draft.cards.at(-1)} \u043A\u0430\u0440\u0442` : `\u043A\u0430\u0440\u0442 \u043F\u043E \u0440\u0430\u0443\u043D\u0434\u0430\u043C \u2014 ${draft.cards.join(", ")}`;
document.querySelector("#format-summary span").textContent = `${rounds} \xB7 ${hand}`;
function updateLead() {
  const seats = Array.from(
    names.querySelectorAll("input"),
    (input, index) => new Option(input.value.trim() || input.placeholder, String(index))
  );
  lead.replaceChildren(new Option("\u041D\u0435 \u043E\u0442\u043C\u0435\u0447\u0430\u0442\u044C", ""), ...seats);
  lead.value = draft.firstLead == null ? "" : String(draft.firstLead);
}
lead.addEventListener("change", () => {
  draft.firstLead = lead.value === "" ? void 0 : Number(lead.value);
  saveDraft();
});
function renderPlayers() {
  names.innerHTML = nunjucks.render("players-names.njk", {
    playersCount: draft.count,
    players: draft.names.map((name, i) => name === `\u0418\u0433\u0440\u043E\u043A ${i + 1}` ? "" : name)
  });
  updateLead();
}
function saveNames() {
  const values = Array.from(names.querySelectorAll("input"), (input) => input.value);
  draft.names.splice(0, values.length, ...values);
  updateLead();
  saveDraft();
}
for (const count2 of form.querySelectorAll('[name="players-count"]')) {
  count2.checked = Number(count2.value) === draft.count;
  count2.addEventListener("change", () => {
    draft.count = Number(count2.value);
    if (draft.firstLead != null && draft.firstLead >= draft.count) delete draft.firstLead;
    saveDraft();
    renderPlayers();
  });
}
renderPlayers();
names.addEventListener("input", saveNames);
names.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.isComposing) return;
  const input = event.target;
  const next = input.closest("label")?.nextElementSibling?.querySelector("input");
  if (next) {
    event.preventDefault();
    next.focus();
  }
});
function begin() {
  if (startGame()) location.href = getUrl("/game/");
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  saveNames();
  if (GameData.state.gameInProgress) replace.showModal();
  else begin();
});
document.querySelector("#confirm-start").addEventListener("click", begin);
