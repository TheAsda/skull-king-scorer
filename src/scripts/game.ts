import { GameData, hasScore, leadSeat, roundStatus, type RoundData } from './game-data.js';
import { calculateTotalScore, roundScore, standings } from './calculation.js';
import { count, signed } from './labels.js';
import { setupEntry } from './entry.js';
import { getUrl } from './url.js';

const { players, rounds, roundsCards, gameInProgress, gameFinished, reviewing } = GameData.state;

if (gameFinished || !gameInProgress) {
  location.replace(getUrl(gameFinished ? '/results/' : '/new-game/'));
} else {
  const requested = Number(new URLSearchParams(location.search).get('round')) - 1;
  const current = GameData.currentRound;
  const round = Number.isInteger(requested) && requested >= 0 && requested <= current
    ? requested : current;
  history.replaceState(null, '', `?round=${round + 1}`);
  showRound(round);
}

function showRound(round: number) {
  const last = round === roundsCards.length - 1;
  const editing = round < rounds.length - 1;
  const cards = roundsCards[round];
  const lead = leadSeat(round);
  const root = document.querySelector<HTMLElement>('#round')!;
  root.innerHTML = nunjucks.render('round.njk', {
    players, round, editing, rounds: roundsCards.length,
    leadName: lead == null ? null : players[lead],
    cardsLabel: count(cards, 'карта', 'карты', 'карт'),
  });
  document.title = `Раунд ${round + 1} · Skull King`;

  const rows = root.querySelectorAll<HTMLTableRowElement>('tbody tr');
  const steps = root.querySelectorAll<HTMLButtonElement>('.progress button');
  const next = root.querySelector<HTMLButtonElement>('#next')!;
  const tally = root.querySelector<HTMLElement>('#tally')!;
  const feedback = root.querySelector<HTMLElement>('#feedback')!;
  const history = document.querySelector<HTMLDialogElement>('#history')!;
  const historyLink = document.querySelector<HTMLButtonElement>('#open-history')!;
  const ranking = root.querySelector<HTMLElement>('#ranking-content')!;
  const discardButton = root.querySelector<HTMLButtonElement>('#discard-button')!;
  const finish = document.querySelector<HTMLDialogElement>('#finish')!;
  const correction = document.querySelector<HTMLDialogElement>('#correction')!;
  const confirmDiscard = correction.querySelector<HTMLButtonElement>('#confirm-discard')!;
  const edit = setupEntry(round, update, correctTricks);
  const picker = document.querySelector<HTMLDialogElement>('#picker')!;
  picker.addEventListener('close', () => {
    if (!correction.open && feedback.classList.contains('error')) feedback.scrollIntoView({ block: 'nearest' });
  });

  function missing(key: 'bet' | 'take') {
    for (let offset = 0; offset < players.length; offset++) {
      const i = ((lead ?? 0) + offset) % players.length;
      if (rounds[round]?.[i]?.[key] == null) return i;
    }
    return -1;
  }

  function correctTricks(recipient?: number) {
    const { tricks, expected, discarded, pendingDiscards } = roundStatus(round);
    const transfer = recipient != null;
    correction.querySelector('h2')!.textContent = transfer ? 'Перенести взятку' : 'Проверить взятки';
    confirmDiscard.hidden = transfer || (!discarded && !pendingDiscards);
    confirmDiscard.querySelector('span')!.textContent = pendingDiscards
      ? `Подтвердить сброс · ${count(pendingDiscards, 'взятка', 'взятки', 'взяток')}`
      : 'Отменить сброс';
    correction.querySelector('#difference')!.textContent = transfer
      ? `${players[recipient]} получит одну взятку. У кого её убрать?`
      : pendingDiscards
        ? `Взято ${tricks} из ${cards}. Если был Кракен или белые флаги, подтвердите сброс. Иначе выберите игрока для правки.`
        : `Записано взяток: ${tricks} из ${expected}. У кого исправить?`;
    const choices = players.flatMap((name, i) => {
      const data = rounds[round][i];
      if (data?.take == null || (transfer && (i === recipient || !data.take))) return [];
      const button = document.createElement('button');
      const icon = rows[i].querySelector('.emblem')!.cloneNode(true);
      const player = document.createElement('span');
      player.textContent = name;
      const bid = document.createElement('small');
      bid.textContent = `Ставка ${data.bet}`;
      const value = document.createElement('strong');
      value.textContent = transfer ? `${data.take} → ${data.take - 1}` : String(data.take);
      button.append(icon, player, bid, value);
      button.addEventListener('click', () => {
        correction.close();
        if (transfer) {
          GameData.transferTrick(round, i, recipient);
          update();
          picker.close();
        } else {
          edit(i, 'take');
        }
      });
      return button;
    });
    correction.querySelector('#correct-players')!.replaceChildren(...choices);
    correction.showModal();
  }

  function update() {
    const { bids, bidTotal, tricks, expected, complete, valid, discarded, pendingDiscards } = roundStatus(round);
    const bidding = bids < players.length;
    const latest = GameData.currentRound;
    const totals = players.map((_, index) => calculateTotalScore(index, round + 1));
    const high = Math.max(...totals);
    const showLeader = totals.some(total => total < high) &&
      (valid || !rounds[round]?.some(hasScore));
    steps.forEach((step, index) => {
      step.disabled = index > latest || index === round;
      step.classList.toggle('done', index < rounds.length && roundStatus(index).valid);
    });
    rows.forEach((row, i) => {
      const data = rounds[round]?.[i];
      const exact = hasScore(data) && data.bet === data.take;
      const delta = roundScore(round, i);
      const total = totals[i];
      row.querySelector('.leader')!.toggleAttribute('hidden', !showLeader || total !== high);
      row.classList.toggle('leading', showLeader && total === high);
      const change = row.querySelector('small')!;
      const score = row.querySelector('.total span')!;
      score.textContent = String(total).replace('-', '−');
      score.classList.toggle('wide', score.textContent.length >= 5);
      change.textContent = delta === null || round === 0 ? '' : signed(delta);
      score.classList.toggle('first-gain', round === 0 && delta !== null && delta > 0);
      score.classList.toggle('loss', round === 0 && delta !== null && delta < 0);
      change.className = delta !== null && delta < 0 ? 'loss' : '';
      for (const button of row.querySelectorAll<HTMLButtonElement>('[data-entry]')) {
        const key = button.dataset.entry as keyof RoundData;
        const label = { bet: 'Ставка', take: 'Взятки', bonuses: 'Бонусы' }[key];
        const value = data?.[key];
        button.disabled = (key === 'bonuses' && !exact) || (key === 'take' && bidding && value == null);
        button.classList.toggle('empty', value == null);
        button.textContent = key === 'bonuses'
          ? exact ? value ? signed(value) : '+' : '–'
          : String(value ?? '–');
        const detail = button.disabled
          ? key === 'take' ? 'после ставок' : 'только при точной ставке'
          : value ?? 'не указано';
        button.setAttribute('aria-label', `${players[i]}, ${label}, ${detail}`);
      }
    });

    root.dataset.stage = bidding ? 'bet' : valid ? 'complete' : 'take';
    discardButton.hidden = bidding && !discarded;
    discardButton.classList.toggle('suggest', !discarded && pendingDiscards > 0);
    discardButton.setAttribute('aria-pressed', String(discarded > 0));
    discardButton.querySelector('span')!.textContent = discarded
      ? `Сброс · ${discarded}` : pendingDiscards > 1 ? 'Сброс' : 'Кракен';
    discardButton.title = discarded ? 'Отменить сброс' : pendingDiscards > 1
      ? 'Проверить сброшенные взятки' : 'Одну взятку забрал Кракен';
    root.querySelector('#tally-label')!.textContent = bidding ? 'Сделали ставку' : 'Взятки';
    tally.textContent = bidding ? `${bids} из ${players.length}` : `${tricks} из ${expected}`;
    root.querySelector('#bid-total')!.textContent = String(bidTotal);
    // Include the same provisional points displayed in the table.
    const provisional = !valid && rounds[round]?.some(hasScore);
    const end = valid || provisional ? round + 1 : round;
    historyLink.hidden = end === 0;
    const results = standings(end);
    // Until every seat is scored, keep table order and withhold ranks.
    if (provisional) results.sort((a, b) => a.index - b.index);
    const expanded = Array.from(ranking.querySelectorAll('details[open]'), row => row.getAttribute('data-player'));
    ranking.innerHTML = nunjucks.render('history.njk', { end, provisional, results });
    for (const row of ranking.querySelectorAll('details')) row.open = expanded.includes(row.getAttribute('data-player'));
    const wrongCount = tricks > expected || (complete && !valid);
    tally.className = valid ? 'valid' : wrongCount ? 'error' : '';
    feedback.textContent = '';
    feedback.className = '';
    if (wrongCount) {
      feedback.className = 'error';
      if (pendingDiscards) {
        feedback.textContent = `Взято ${tricks} из ${cards}. Подтвердите сброс или исправьте взятки.`;
      } else if (discarded && tricks > expected) {
        feedback.textContent = 'С учётом сброса взяток слишком много. Проверьте числа или отмените сброс.';
      } else {
        feedback.textContent = `Сумма взяток должна быть ${expected}. Исправьте числа в таблице.`;
      }
    } else {
      const bonusAvailable = valid && rounds[round].some(data =>
        hasScore(data) && data.bet === data.take && !data.bonuses
      );
      const reminders = [];
      if (round === 0 && bids === 0) reminders.push('Нажмите на ставку любого игрока, чтобы начать.');
      if (discarded) reminders.push(`Сброшено взяток: ${discarded}.`);
      if (bonusAvailable) reminders.push('Если есть бонусы за карты, нажмите «+».');
      feedback.textContent = reminders.join(' ');
    }

    const started = bidding ? bids > 0 : rounds[round]?.some(data => data?.take != null);
    next.querySelector('span')!.textContent =
      !complete && started ? 'Продолжить ввод' :
      bidding ? 'Внести ставки' :
      !complete ? 'Внести взятки' :
      !valid ? 'Проверить взятки' :
      reviewing && roundsCards.every((_, i) => roundStatus(i).valid) ? 'К итогам' :
      editing ? `К раунду ${latest + 1}` :
      last ? 'Завершить игру' : 'Следующий раунд';
  }

  historyLink.addEventListener('click', () => {
    history.querySelector('#history-content')!.replaceChildren(...Array.from(ranking.children, item => item.cloneNode(true)));
    history.showModal();
  });
  const switcher = root.querySelector<HTMLButtonElement>('#round-switcher')!;
  const roundChoice = document.querySelector<HTMLDialogElement>('#round-choice')!;
  const progress = root.querySelector('.progress')!;
  switcher.addEventListener('click', () => {
    roundChoice.append(progress);
    roundChoice.showModal();
  });
  roundChoice.addEventListener('close', () => root.querySelector('.title-row')!.after(progress));
  steps.forEach((step, i) => {
    step.addEventListener('click', () => { location.search = `?round=${i + 1}`; });
  });
  rows.forEach((row, i) => {
    for (const button of row.querySelectorAll<HTMLButtonElement>('[data-entry]')) {
      button.addEventListener('click', () => edit(i, button.dataset.entry as keyof RoundData));
    }
  });

  function setDiscarded(amount: number) {
    GameData.setDiscarded(round, amount);
    update();
    if (feedback.classList.contains('error')) feedback.scrollIntoView({ block: 'nearest' });
  }
  discardButton.addEventListener('click', () => {
    const { discarded, pendingDiscards } = roundStatus(round);
    if (discarded) setDiscarded(0);
    else if (pendingDiscards > 1) correctTricks();
    else setDiscarded(1);
  });
  confirmDiscard.addEventListener('click', () => {
    setDiscarded(roundStatus(round).pendingDiscards);
    correction.close();
    picker.close();
  });

  next.addEventListener('click', () => {
    const bid = missing('bet');
    if (bid !== -1) return edit(bid, 'bet');
    const take = missing('take');
    if (take !== -1) return edit(take, 'take');
    if (!roundStatus(round).valid) {
      correctTricks();
    } else if (reviewing && roundsCards.every((_, i) => roundStatus(i).valid)) {
      GameData.markComplete();
      location.replace(getUrl('/results/'));
    } else if (editing) {
      location.search = `?round=${GameData.currentRound + 1}`;
    } else if (last) {
      finish.showModal();
    } else {
      GameData.advance(round);
      location.search = `?round=${round + 2}`;
    }
  });

  finish.querySelector('#confirm-finish')!.addEventListener('click', () => {
    GameData.markComplete();
    location.href = getUrl('/results/');
  });
  update();
}
