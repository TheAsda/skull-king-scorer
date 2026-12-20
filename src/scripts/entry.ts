import { GameData, availableTricks, hasScore, roundStatus, type RoundData } from './game-data.js';
import { calculateScore } from './calculation.js';
import { count, signed } from './labels.js';

type Field = 'bet' | 'take';
const labels = { bet: 'Ставка', take: 'Взятки' };

export function setupEntry(round: number, update: () => void, correctTricks: (recipient?: number) => void) {
  const { players, roundsCards, rounds } = GameData.state;
  const cards = roundsCards[round];
  const picker = document.querySelector<HTMLDialogElement>('#picker')!;
  const numbers = picker.querySelector<HTMLElement>('#numbers')!;
  const clear = picker.querySelector<HTMLButtonElement>('#clear')!;
  const remaining = picker.querySelector<HTMLElement>('#remaining')!;
  const upNext = picker.querySelector<HTMLElement>('#up-next')!;
  const zeroRest = picker.querySelector<HTMLButtonElement>('#zero-rest')!;
  const adjust = picker.querySelector<HTMLButtonElement>('#adjust-tricks')!;
  const rows = document.querySelectorAll<HTMLTableRowElement>('.sheet tbody tr');
  const bonus = document.querySelector<HTMLDialogElement>('#bonus')!;
  const amount = bonus.querySelector<HTMLInputElement>('#amount')!;
  const undo = bonus.querySelector<HTMLButtonElement>('#subtract')!;
  let seat = 0;
  let field: Field = 'bet';
  let pendingOne = false;

  function entry(): RoundData {
    return rounds[round]?.[seat] ?? { bet: null, take: null, bonuses: 0 };
  }

  function nextBlank() {
    for (let offset = 1; offset < players.length; offset++) {
      const next = (seat + offset) % players.length;
      if (rounds[round]?.[next]?.[field] == null) return next;
    }
    return null;
  }

  function displaySeat(dialog: HTMLDialogElement) {
    const emblem = dialog.querySelector('.emblem')!;
    emblem.setAttribute('class', `emblem seat-${seat}`);
    emblem.querySelector('use')!.setAttribute('href', `#seat-${seat}`);
    const title = dialog.querySelector('h2')!;
    title.textContent = players[seat];
    return title;
  }

  function displayPicker() {
    pendingOne = false;
    rows.forEach((row, i) => row.classList.toggle('active', i === seat));
    const title = displaySeat(picker);
    const label = field === 'take' && entry().bet != null
      ? `Взятки · ставка ${entry().bet}`
      : `${labels[field]} · ${count(cards, 'карта', 'карты', 'карт')}`;
    picker.querySelector('#picker-label')!.textContent = label;
    const current = entry()[field];
    const { expected, bidTotal, bids, valid } = roundStatus(round);
    const recorded = field === 'bet' ? bids : rounds[round].filter(data => data?.take != null).length;
    picker.querySelector('#position')!.textContent = current === null
      ? `Ввод ${recorded + 1} из ${players.length}` : `Место ${seat + 1} из ${players.length}`;
    const left = availableTricks(round, seat);
    remaining.hidden = false;
    remaining.classList.toggle('error', field === 'take' && left < 0);
    if (field === 'bet') remaining.textContent = `Сумма ставок · ${bidTotal}`;
    else if (left < 0) remaining.textContent = `Лишних взяток: ${-left}`;
    else if (valid) remaining.textContent = `Распределены все взятки: ${expected} из ${expected}`;
    else remaining.textContent = `${left === 1 ? 'Осталась' : 'Осталось'} ${left} из ${expected}`;
    const next = nextBlank();
    adjust.hidden = field !== 'take' || left >= cards;
    const transfer = valid && left < expected;
    adjust.classList.toggle('transfer', transfer);
    adjust.querySelector('span')!.textContent = transfer ? 'Перенести взятку сюда' : 'Исправить взятки';
    zeroRest.hidden = field !== 'take' || left !== 0 || current !== null || next === null;
    upNext.textContent = current !== null ? 'Правка значения' :
      next === null ? 'Последний ввод' : `Далее — ${players[next]}`;
    clear.hidden = current === null;
    for (const button of numbers.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(Number(button.value) === current));
      button.disabled = field === 'take' && Number(button.value) > Math.max(0, left);
    }
    if (!picker.open) picker.showModal();
    // A blank bid has no selected number. Zero is a separate, meaningful choice.
    title.focus({ preventScroll: true });
  }

  function choose(value: number | null) {
    if (value !== null && numbers.querySelector<HTMLButtonElement>(`[value="${value}"]`)!.disabled) return;
    const wasEmpty = entry()[field] === null;
    const data = { ...entry(), [field]: value };
    GameData.savePlayer(round, seat, data);
    update();
    // Collect a whole column in seating order. A correction changes only one cell.
    const next = nextBlank();
    if (value !== null && wasEmpty && next !== null) {
      seat = next;
      displayPicker();
      return;
    }
    picker.close();
  }

  for (let i = 0; i <= cards; i++) {
    const button = document.createElement('button');
    button.value = button.textContent = String(i);
    button.addEventListener('click', () => choose(i));
    numbers.append(button);
  }
  const columns = Math.ceil((cards + 1) / Math.ceil((cards + 1) / 5));
  numbers.style.setProperty('--columns', String(columns));
  clear.addEventListener('click', () => choose(null));
  adjust.addEventListener('click', () => {
    const { valid, expected } = roundStatus(round);
    correctTricks(valid && availableTricks(round, seat) < expected ? seat : undefined);
  });
  zeroRest.addEventListener('click', () => {
    GameData.fillZeroTricks(round);
    update();
    picker.close();
  });
  picker.addEventListener('close', () => {
    rows.forEach(row => row.classList.remove('active'));
  });
  function move(offset: number) {
    seat = (seat + offset + players.length) % players.length;
    displayPicker();
  }
  picker.querySelector('#prior-seat')!.addEventListener('click', () => move(-1));
  picker.querySelector('#next-seat')!.addEventListener('click', () => move(1));
  picker.addEventListener('focusin', () => {
    if (pendingOne) upNext.textContent = entry()[field] === null ? 'Выберите число' : 'Правка значения';
    pendingOne = false;
  });
  picker.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (!/^\d$/.test(event.key) || Number(event.key) > cards) return;
    event.preventDefault();
    // In a ten-card hand, let the scorer finish typing 10 before moving seats.
    if (cards === 10 && event.key === '1') {
      const one = numbers.querySelector<HTMLButtonElement>('[value="1"]')!;
      if (one.disabled) return;
      one.focus();
      pendingOne = true;
      upNext.textContent = numbers.querySelector<HTMLButtonElement>('[value="10"]')!.disabled
        ? 'Enter — 1' : 'Enter — 1 · 0 — 10';
      return;
    }
    const ten = pendingOne && event.key === '0';
    choose(ten ? 10 : Number(event.key));
  });

  const parts: number[] = [];
  let initialBonus = 0;
  function previewScore() {
    const data = entry();
    if (!hasScore(data)) return;
    const base = calculateScore(round, data.bet, data.take);
    bonus.querySelector('#base-points')!.textContent = `За ставку ${data.bet} уже начислено ${signed(base)}`;
    const valid = amount.validity.valid;
    amount.setAttribute('aria-invalid', String(!valid));
    bonus.querySelector('#amount-error')!.textContent = valid ? '' : 'Укажите целое число от 0 до 999.';
    bonus.querySelector<HTMLButtonElement>('[type="submit"]')!.disabled = !valid;
    const value = Number(amount.value);
    bonus.querySelector<HTMLButtonElement>('#reset')!.disabled = valid && !value;
    bonus.querySelector('output')!.value = valid ? signed(base + value) : '–';
    const last = parts.at(-1) ?? Math.min(10, value);
    undo.disabled = !parts.length && (!valid || !value);
    undo.textContent = parts.length ? `Отменить +${last}` : undo.disabled ? 'Отменить' : `Вычесть ${last}`;
    const terms = initialBonus ? [initialBonus, ...parts] : parts;
    bonus.querySelector('#sum-parts')!.textContent = terms.length > 1
      ? terms.join(' + ')
      : 'Введите или сложите';
  }

  function changeAmount(delta: number) {
    parts.push(delta);
    amount.value = String(Number(amount.value) + delta);
    previewScore();
  }

  function resetParts() {
    parts.length = 0;
    initialBonus = Number(amount.value);
    previewScore();
  }
  bonus.querySelectorAll<HTMLButtonElement>('.increments button, .bonus-guide button').forEach((button) => {
    button.addEventListener('click', () => changeAmount(Number(button.value)));
  });
  bonus.querySelector('#reset')!.addEventListener('click', () => {
    amount.value = '';
    resetParts();
  });
  undo.addEventListener('click', () => {
    if (parts.length) amount.value = String(Number(amount.value) - parts.pop()!);
    else {
      initialBonus = Math.max(0, initialBonus - 10);
      amount.value = String(initialBonus);
    }
    previewScore();
  });
  amount.addEventListener('input', resetParts);
  amount.addEventListener('focus', () => amount.select());
  bonus.querySelector('form')!.addEventListener('submit', (event) => {
    event.preventDefault();
    GameData.savePlayer(round, seat, { ...entry(), bonuses: Number(amount.value) });
    update();
    bonus.close();
  });

  return function edit(player: number, key: keyof RoundData) {
    seat = player;
    if (key === 'bonuses') {
      displaySeat(bonus);
      amount.value = entry().bonuses ? String(entry().bonuses) : '';
      resetParts();
      bonus.showModal();
    } else {
      field = key;
      displayPicker();
    }
  };
}
