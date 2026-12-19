import './nunjucks-init.js';
import { GameData } from './game-data.js';
import {
  calculateScore,
  getPreviousRoundsTotal,
  getRoundCards,
} from './calculation.js';
import { getUrl } from './url.js';

if (GameData.state.gameFinished) {
  location.href = getUrl('/results');
}
if (!GameData.state.gameInProgress) {
  location.href = getUrl('/new-game');
}

function getCurrentRound() {
  const round = new URLSearchParams(location.search).get('round');
  if (!round || Number(round) > 10 || Number(round) < 1) {
    const url = new URL(location.href);
    url.searchParams.set('round', (1).toString());
    location.href = url.href;
    return 0;
  } else {
    return Number(round) - 1;
  }
}

const round = getCurrentRound();

const roundData = GameData.state.rounds[round] ?? [];

document.querySelector('#round')!.innerHTML = nunjucks.render('round.njk', {
  roundIndex: round,
  roundCards: GameData.state.roundsCards[round],
  rounds: GameData.state.roundsCards.length,
  players: GameData.state.players.map((name, i) => ({
    name,
    index: i,
    bet: roundData[i]?.bet,
    take: roundData[i]?.take,
    bonuses: roundData[i]?.bonuses,
  })),
});

document
  .querySelector('#header-title')!
  .replaceChildren(
    document
      .querySelector<HTMLTemplateElement>('#round-header')!
      .content.cloneNode(true)
  );

const form = document.querySelector<HTMLFormElement>('#round-form')!;

function attachCalculation(row: HTMLTableRowElement) {
  const playerIndex = Number(row.dataset.index);
  const betSelect = row.querySelector<HTMLSelectElement>(
    `select[name="bet-${playerIndex}"]`
  )!;
  const takeSelect = row.querySelector<HTMLSelectElement>(
    `select[name="take-${playerIndex}"]`
  )!;
  const bonusesInput = row.querySelector<HTMLInputElement>(
    `input[name="bonuses-${playerIndex}"]`
  )!;
  const result = row.querySelector('[data-result]')!;
  function recalculateScore() {
    if (betSelect.value === '' || takeSelect.value === '') {
      if (round === 0) {
        result.textContent = '-';
      } else {
        result.textContent = getPreviousRoundsTotal(
          round,
          playerIndex
        ).toString();
      }
      return;
    }
    const bet = takeSelect.value ? Number(betSelect.value) : 0;
    const take = takeSelect.value ? Number(takeSelect.value) : 0;
    const bonuses = bonusesInput.value ? Number(bonusesInput.value) : 0;
    GameData.savePlayer(round, playerIndex, {
      bet,
      take,
      bonuses,
    });
    const roundScore = calculateScore(round, bet, take, bonuses);
    if (round === 0) {
      result.textContent = roundScore.toString();
    } else {
      const resultScore =
        getPreviousRoundsTotal(round, playerIndex) + roundScore;
      result.textContent = `${resultScore} (${roundScore})`;
    }
  }
  recalculateScore();
  betSelect.addEventListener('change', recalculateScore);
  takeSelect.addEventListener('change', recalculateScore);
  bonusesInput.addEventListener('change', recalculateScore);
}

form
  .querySelectorAll<HTMLTableRowElement>('tr[data-index]')
  .forEach(attachCalculation);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const { players, rounds, roundsCards } = GameData.state;
  for (let i = 0; i < players.length; i++) {
    const bet = formData.get(`bet-${i}`);
    const take = formData.get(`take-${i}`);
    if (bet === '' || take === '') {
      alert(`Игрок ${players[i]} не заполнен`);
      return;
    }
  }
  const takesSum = rounds[round].reduce((a, b) => a + b.take, 0);
  const roundCards = getRoundCards(round);
  const discarded = roundCards - takesSum;
  if (discarded < 0) {
    alert(`Проверьте введенные данные (${takesSum} из ${roundCards})`);
    return;
  }
  if (discarded > 0) {
    const discardsConfirmed = confirm(
      `Взято взяток: ${takesSum} из ${roundCards}.\n` +
        `Сброшено взяток: ${discarded} (например, из-за кракена или белых флагов).\n\n` +
        'Всё верно?'
    );
    if (!discardsConfirmed) {
      return;
    }
  }
  if (round === roundsCards.length - 1) {
    const finishConfirmed = confirm('Завершить игру?');
    if (!finishConfirmed) {
      return;
    }
    finishGame();
  } else {
    nextRound();
  }
});

function nextRound() {
  const url = new URL(location.href);
  url.searchParams.set('round', (round + 2).toString());
  document.querySelector('#round')!.classList.add('transition-forwards');
  location.href = url.href;
}

function prevRound() {
  const url = new URL(location.href);
  url.searchParams.set('round', round.toString());
  document.querySelector('#round')!.classList.add('transition-backwards');
  location.href = url.href;
}

function finishGame() {
  GameData.markComplete();
  location.href = getUrl('/results');
}

document
  .querySelector('#previous-round-button')
  ?.addEventListener('click', prevRound);
