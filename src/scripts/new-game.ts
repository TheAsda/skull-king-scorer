import { draft, formats, saveDraft } from './setup.js';
import { getUrl } from './url.js';

const form = document.querySelector<HTMLFormElement>('#new-game-form')!;
const custom = form.querySelector<HTMLFieldSetElement>('#custom')!;
const rounds = form.querySelector<HTMLSelectElement>('#rounds-count')!;
const fields = form.querySelector<HTMLElement>('#round-cards')!;
const options = form.querySelectorAll<HTMLInputElement>('[name="format"]');

const preset = Object.entries(formats).find(([, cards]) =>
  cards.length === draft.cards.length && cards.every((n, i) => draft.cards[i] === n)
);
const customCards = [...draft.cards];
rounds.value = String(customCards.length);

function renderCards() {
  const values = Array.from({ length: Number(rounds.value) }, (_, i) => customCards[i] ?? i + 1);
  fields.innerHTML = nunjucks.render('round-cards.njk', { values });
}

function selectFormat(id: string) {
  custom.hidden = custom.disabled = id !== 'custom';
  const values = Array.from(fields.querySelectorAll('select'), field => Number(field.value));
  draft.cards = id === 'custom' ? values : [...formats[id as keyof typeof formats]];
  saveDraft();
}

renderCards();
for (const option of options) {
  option.checked = option.value === (preset?.[0] ?? 'custom');
  option.addEventListener('change', () => selectFormat(option.value));
}
selectFormat(preset?.[0] ?? 'custom');

rounds.addEventListener('change', () => {
  renderCards();
  selectFormat('custom');
});
fields.addEventListener('change', () => {
  selectFormat('custom');
  customCards.splice(0, draft.cards.length, ...draft.cards);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  location.href = getUrl('/players/');
});
