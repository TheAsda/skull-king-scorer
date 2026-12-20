import { GameData } from "./game-data.js";
import { count } from "./labels.js";
const { gameFinished, gameInProgress, roundsCards, players } = GameData.state;
if (gameFinished) {
  document.querySelector("#results-button").hidden = false;
} else if (gameInProgress) {
  document.querySelector("#continue-button").hidden = false;
  document.querySelector("#new-game-button").className = "secondary";
  const progress = document.querySelector("#progress");
  const playerCount = count(players.length, "\u0438\u0433\u0440\u043E\u043A", "\u0438\u0433\u0440\u043E\u043A\u0430", "\u0438\u0433\u0440\u043E\u043A\u043E\u0432");
  progress.textContent = `\u0420\u0430\u0443\u043D\u0434 ${GameData.currentRound + 1} \u0438\u0437 ${roundsCards.length} \xB7 ${playerCount}`;
  progress.hidden = false;
}
