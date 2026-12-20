import { GameData } from './game-data.js';
import { draft, saveDraft, startGame } from './setup.js';
import { getUrl } from './url.js';
import { count } from './labels.js';

const form = document.querySelector<HTMLFormElement>('#players-form')!;
const names = form.querySelector<HTMLElement>('#player-names')!;
const lead = form.querySelector<HTMLSelectElement>('#first-lead')!;
const replace = document.querySelector<HTMLDialogElement>('#replace')!;

const rounds = count(draft.cards.length, 'раунд', 'раунда', 'раундов');
const hand = draft.cards.every(n => n === draft.cards[0])
  ? count(draft.cards[0], 'карта', 'карты', 'карт')
  : draft.cards.every((n, i) => n === draft.cards[0] + i)
    ? `от ${draft.cards[0]} до ${draft.cards.at(-1)} карт`
    : `карт по раундам — ${draft.cards.join(', ')}`;
document.querySelector('#format-summary span')!.textContent = `${rounds} · ${hand}`;

function updateLead() {
  const seats = Array.from(names.querySelectorAll('input'), (input, index) =>
    new Option(input.value.trim() || input.placeholder, String(index))
  );
  lead.replaceChildren(new Option('Не отмечать', ''), ...seats);
  lead.value = draft.firstLead == null ? '' : String(draft.firstLead);
}

lead.addEventListener('change', () => {
  draft.firstLead = lead.value === '' ? undefined : Number(lead.value);
  saveDraft();
});

function renderPlayers() {
  names.innerHTML = nunjucks.render('players-names.njk', {
    playersCount: draft.count,
    players: draft.names.map((name, i) => name === `Игрок ${i + 1}` ? '' : name),
  });
  updateLead();
}

function saveNames() {
  const values = Array.from(names.querySelectorAll('input'), input => input.value);
  draft.names.splice(0, values.length, ...values);
  updateLead();
  saveDraft();
}

for (const count of form.querySelectorAll<HTMLInputElement>('[name="players-count"]')) {
  count.checked = Number(count.value) === draft.count;
  count.addEventListener('change', () => {
    draft.count = Number(count.value);
    if (draft.firstLead != null && draft.firstLead >= draft.count) delete draft.firstLead;
    saveDraft();
    renderPlayers();
  });
}
renderPlayers();
names.addEventListener('input', saveNames);
names.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.isComposing) return;
  const input = event.target as HTMLInputElement;
  const next = input.closest('label')?.nextElementSibling?.querySelector('input');
  if (next) {
    event.preventDefault();
    next.focus();
  }
});

function begin() {
  if (startGame()) location.href = getUrl('/game/');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  saveNames();
  if (GameData.state.gameInProgress) replace.showModal();
  else begin();
});
document.querySelector('#confirm-start')!.addEventListener('click', begin);
