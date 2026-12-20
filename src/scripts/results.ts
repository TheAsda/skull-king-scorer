import { GameData } from './game-data.js';
import { standings } from './calculation.js';
import { getUrl } from './url.js';
import { count } from './labels.js';

const { players, roundsCards, gameFinished } = GameData.state;

if (!gameFinished) {
  location.replace(getUrl('/game/'));
} else {
  const results = standings(roundsCards.length);
  const top = results[0].total;
  const winners = results.filter(player => player.rank === 1);

  document.querySelector('#results')!.innerHTML = nunjucks.render('results.njk', {
    winners: winners.map(player => player.name).join(', '),
    tied: winners.length > 1,
    points: count(top, 'очко', 'очка', 'очков'),
    results,
    rounds: count(roundsCards.length, 'раунд', 'раунда', 'раундов'),
  });
  const replay = document.querySelector<HTMLDialogElement>('#replay')!;
  document.querySelector('#revise')!.addEventListener('click', () => {
    if (GameData.reopen()) location.replace(getUrl('/game/'));
  });
  document.querySelector('#again')!.addEventListener('click', () => replay.showModal());
  document.querySelector('#confirm-replay')!.addEventListener('click', () => {
    if (GameData.startGame(players, roundsCards, GameData.state.firstLead)) {
      location.replace(getUrl('/game/'));
    }
  });
}
