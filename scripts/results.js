import { GameData } from "./game-data.js";
import { standings } from "./calculation.js";
import { getUrl } from "./url.js";
import { count } from "./labels.js";
const { players, roundsCards, gameFinished } = GameData.state;
if (!gameFinished) {
  location.replace(getUrl("/game/"));
} else {
  const results = standings(roundsCards.length);
  const top = results[0].total;
  const winners = results.filter((player) => player.rank === 1);
  document.querySelector("#results").innerHTML = nunjucks.render("results.njk", {
    winners: winners.map((player) => player.name).join(", "),
    tied: winners.length > 1,
    points: count(top, "\u043E\u0447\u043A\u043E", "\u043E\u0447\u043A\u0430", "\u043E\u0447\u043A\u043E\u0432"),
    results,
    rounds: count(roundsCards.length, "\u0440\u0430\u0443\u043D\u0434", "\u0440\u0430\u0443\u043D\u0434\u0430", "\u0440\u0430\u0443\u043D\u0434\u043E\u0432")
  });
  const replay = document.querySelector("#replay");
  document.querySelector("#revise").addEventListener("click", () => {
    if (GameData.reopen()) location.replace(getUrl("/game/"));
  });
  document.querySelector("#again").addEventListener("click", () => replay.showModal());
  document.querySelector("#confirm-replay").addEventListener("click", () => {
    if (GameData.startGame(players, roundsCards, GameData.state.firstLead)) {
      location.replace(getUrl("/game/"));
    }
  });
}
