import { GameData } from './game-data.js';
import { count } from './labels.js';

const { gameFinished, gameInProgress, roundsCards, players } = GameData.state;
if (gameFinished) {
  document.querySelector<HTMLElement>('#results-button')!.hidden = false;
} else if (gameInProgress) {
  document.querySelector<HTMLElement>('#continue-button')!.hidden = false;
  document.querySelector('#new-game-button')!.className = 'secondary';
  const progress = document.querySelector<HTMLElement>('#progress')!;
  const playerCount = count(players.length, 'игрок', 'игрока', 'игроков');
  progress.textContent = `Раунд ${GameData.currentRound + 1} из ${roundsCards.length} · ${playerCount}`;
  progress.hidden = false;
}
