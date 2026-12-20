import { GameData, hasScore, leadSeat, roundStatus } from "./game-data.js";
import { calculateTotalScore, roundScore, standings } from "./calculation.js";
import { count, signed } from "./labels.js";
import { setupEntry } from "./entry.js";
import { getUrl } from "./url.js";
const { players, rounds, roundsCards, gameInProgress, gameFinished, reviewing } = GameData.state;
if (gameFinished || !gameInProgress) {
  location.replace(getUrl(gameFinished ? "/results/" : "/new-game/"));
} else {
  const requested = Number(new URLSearchParams(location.search).get("round")) - 1;
  const current = GameData.currentRound;
  const round = Number.isInteger(requested) && requested >= 0 && requested <= current ? requested : current;
  history.replaceState(null, "", `?round=${round + 1}`);
  showRound(round);
}
function showRound(round) {
  const last = round === roundsCards.length - 1;
  const editing = round < rounds.length - 1;
  const cards = roundsCards[round];
  const lead = leadSeat(round);
  const root = document.querySelector("#round");
  root.innerHTML = nunjucks.render("round.njk", {
    players,
    round,
    editing,
    rounds: roundsCards.length,
    leadName: lead == null ? null : players[lead],
    cardsLabel: count(cards, "\u043A\u0430\u0440\u0442\u0430", "\u043A\u0430\u0440\u0442\u044B", "\u043A\u0430\u0440\u0442")
  });
  document.title = `\u0420\u0430\u0443\u043D\u0434 ${round + 1} \xB7 Skull King`;
  const rows = root.querySelectorAll("tbody tr");
  const steps = root.querySelectorAll(".progress button");
  const next = root.querySelector("#next");
  const tally = root.querySelector("#tally");
  const feedback = root.querySelector("#feedback");
  const history2 = document.querySelector("#history");
  const historyLink = document.querySelector("#open-history");
  const ranking = root.querySelector("#ranking-content");
  const discardButton = root.querySelector("#discard-button");
  const finish = document.querySelector("#finish");
  const correction = document.querySelector("#correction");
  const confirmDiscard = correction.querySelector("#confirm-discard");
  const edit = setupEntry(round, update, correctTricks);
  const picker = document.querySelector("#picker");
  picker.addEventListener("close", () => {
    if (!correction.open && feedback.classList.contains("error")) feedback.scrollIntoView({ block: "nearest" });
  });
  function missing(key) {
    for (let offset = 0; offset < players.length; offset++) {
      const i = ((lead ?? 0) + offset) % players.length;
      if (rounds[round]?.[i]?.[key] == null) return i;
    }
    return -1;
  }
  function correctTricks(recipient) {
    const { tricks, expected, discarded, pendingDiscards } = roundStatus(round);
    const transfer = recipient != null;
    correction.querySelector("h2").textContent = transfer ? "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0432\u0437\u044F\u0442\u043A\u0443" : "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0432\u0437\u044F\u0442\u043A\u0438";
    confirmDiscard.hidden = transfer || !discarded && !pendingDiscards;
    confirmDiscard.querySelector("span").textContent = pendingDiscards ? `\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u0441\u0431\u0440\u043E\u0441 \xB7 ${count(pendingDiscards, "\u0432\u0437\u044F\u0442\u043A\u0430", "\u0432\u0437\u044F\u0442\u043A\u0438", "\u0432\u0437\u044F\u0442\u043E\u043A")}` : "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u0431\u0440\u043E\u0441";
    correction.querySelector("#difference").textContent = transfer ? `${players[recipient]} \u043F\u043E\u043B\u0443\u0447\u0438\u0442 \u043E\u0434\u043D\u0443 \u0432\u0437\u044F\u0442\u043A\u0443. \u0423 \u043A\u043E\u0433\u043E \u0435\u0451 \u0443\u0431\u0440\u0430\u0442\u044C?` : pendingDiscards ? `\u0412\u0437\u044F\u0442\u043E ${tricks} \u0438\u0437 ${cards}. \u0415\u0441\u043B\u0438 \u0431\u044B\u043B \u041A\u0440\u0430\u043A\u0435\u043D \u0438\u043B\u0438 \u0431\u0435\u043B\u044B\u0435 \u0444\u043B\u0430\u0433\u0438, \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0441\u0431\u0440\u043E\u0441. \u0418\u043D\u0430\u0447\u0435 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0438\u0433\u0440\u043E\u043A\u0430 \u0434\u043B\u044F \u043F\u0440\u0430\u0432\u043A\u0438.` : `\u0417\u0430\u043F\u0438\u0441\u0430\u043D\u043E \u0432\u0437\u044F\u0442\u043E\u043A: ${tricks} \u0438\u0437 ${expected}. \u0423 \u043A\u043E\u0433\u043E \u0438\u0441\u043F\u0440\u0430\u0432\u0438\u0442\u044C?`;
    const choices = players.flatMap((name, i) => {
      const data = rounds[round][i];
      if (data?.take == null || transfer && (i === recipient || !data.take)) return [];
      const button = document.createElement("button");
      const icon = rows[i].querySelector(".emblem").cloneNode(true);
      const player = document.createElement("span");
      player.textContent = name;
      const bid = document.createElement("small");
      bid.textContent = `\u0421\u0442\u0430\u0432\u043A\u0430 ${data.bet}`;
      const value = document.createElement("strong");
      value.textContent = transfer ? `${data.take} \u2192 ${data.take - 1}` : String(data.take);
      button.append(icon, player, bid, value);
      button.addEventListener("click", () => {
        correction.close();
        if (transfer) {
          if (!GameData.transferTrick(round, i, recipient)) return;
          update();
          picker.close();
        } else {
          edit(i, "take");
        }
      });
      return button;
    });
    correction.querySelector("#correct-players").replaceChildren(...choices);
    correction.showModal();
  }
  function update() {
    const { bids, bidTotal, tricks, expected, complete, valid, discarded, pendingDiscards } = roundStatus(round);
    const bidding = bids < players.length;
    const latest = GameData.currentRound;
    const totals = players.map((_, index) => calculateTotalScore(index, round + 1));
    const high = Math.max(...totals);
    const showLeader = totals.some((total) => total < high) && (valid || !rounds[round]?.some(hasScore));
    steps.forEach((step, index) => {
      step.disabled = index > latest || index === round;
      step.classList.toggle("done", index < rounds.length && roundStatus(index).valid);
    });
    rows.forEach((row, i) => {
      const data = rounds[round]?.[i];
      const exact = hasScore(data) && data.bet === data.take;
      const delta = roundScore(round, i);
      const total = totals[i];
      row.querySelector(".leader").toggleAttribute("hidden", !showLeader || total !== high);
      row.classList.toggle("leading", showLeader && total === high);
      const change = row.querySelector("small");
      const score = row.querySelector(".total span");
      score.textContent = String(total).replace("-", "\u2212");
      score.classList.toggle("wide", score.textContent.length >= 5);
      change.textContent = delta === null || round === 0 ? "" : signed(delta);
      score.classList.toggle("first-gain", round === 0 && delta !== null && delta > 0);
      score.classList.toggle("loss", round === 0 && delta !== null && delta < 0);
      change.className = delta !== null && delta < 0 ? "loss" : "";
      for (const button of row.querySelectorAll("[data-entry]")) {
        const key = button.dataset.entry;
        const label = { bet: "\u0421\u0442\u0430\u0432\u043A\u0430", take: "\u0412\u0437\u044F\u0442\u043A\u0438", bonuses: "\u0411\u043E\u043D\u0443\u0441\u044B" }[key];
        const value = data?.[key];
        button.disabled = key === "bonuses" && !exact || key === "take" && bidding;
        button.classList.toggle("empty", value == null);
        button.textContent = key === "bonuses" ? exact ? value ? signed(value) : "+" : "\u2013" : String(value ?? "\u2013");
        const detail = button.disabled ? key === "take" ? "\u043F\u043E\u0441\u043B\u0435 \u0441\u0442\u0430\u0432\u043E\u043A" : "\u0442\u043E\u043B\u044C\u043A\u043E \u043F\u0440\u0438 \u0442\u043E\u0447\u043D\u043E\u0439 \u0441\u0442\u0430\u0432\u043A\u0435" : value ?? "\u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u043E";
        button.setAttribute("aria-label", `${players[i]}, ${label}, ${detail}`);
      }
    });
    root.dataset.stage = bidding ? "bet" : valid ? "complete" : "take";
    discardButton.hidden = bidding && !discarded;
    discardButton.classList.toggle("suggest", !discarded && pendingDiscards > 0);
    discardButton.setAttribute("aria-pressed", String(discarded > 0));
    discardButton.querySelector("span").textContent = discarded ? `\u0421\u0431\u0440\u043E\u0441 \xB7 ${discarded}` : pendingDiscards > 1 ? "\u0421\u0431\u0440\u043E\u0441" : "\u041A\u0440\u0430\u043A\u0435\u043D";
    discardButton.title = discarded ? "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u0431\u0440\u043E\u0441" : pendingDiscards > 1 ? "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0441\u0431\u0440\u043E\u0448\u0435\u043D\u043D\u044B\u0435 \u0432\u0437\u044F\u0442\u043A\u0438" : "\u041E\u0434\u043D\u0443 \u0432\u0437\u044F\u0442\u043A\u0443 \u0437\u0430\u0431\u0440\u0430\u043B \u041A\u0440\u0430\u043A\u0435\u043D";
    root.querySelector("#tally-label").textContent = bidding ? "\u0421\u0434\u0435\u043B\u0430\u043B\u0438 \u0441\u0442\u0430\u0432\u043A\u0443" : "\u0412\u0437\u044F\u0442\u043A\u0438";
    tally.textContent = bidding ? `${bids} \u0438\u0437 ${players.length}` : `${tricks} \u0438\u0437 ${expected}`;
    root.querySelector("#bid-total").textContent = String(bidTotal);
    const provisional = !valid && rounds[round]?.some(hasScore);
    const end = valid || provisional ? round + 1 : round;
    historyLink.hidden = end === 0;
    const results = standings(end);
    if (provisional) results.sort((a, b) => a.index - b.index);
    const expanded = Array.from(ranking.querySelectorAll("details[open]"), (row) => row.getAttribute("data-player"));
    ranking.innerHTML = nunjucks.render("history.njk", { end, provisional, results });
    for (const row of ranking.querySelectorAll("details")) row.open = expanded.includes(row.getAttribute("data-player"));
    const wrongCount = tricks > expected || complete && !valid;
    tally.className = valid ? "valid" : wrongCount ? "error" : "";
    feedback.textContent = "";
    feedback.className = "";
    if (wrongCount) {
      feedback.className = "error";
      if (pendingDiscards) {
        feedback.textContent = `\u0412\u0437\u044F\u0442\u043E ${tricks} \u0438\u0437 ${cards}. \u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0441\u0431\u0440\u043E\u0441 \u0438\u043B\u0438 \u0438\u0441\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u0432\u0437\u044F\u0442\u043A\u0438.`;
      } else if (discarded && tricks > expected) {
        feedback.textContent = "\u0421 \u0443\u0447\u0451\u0442\u043E\u043C \u0441\u0431\u0440\u043E\u0441\u0430 \u0432\u0437\u044F\u0442\u043E\u043A \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0447\u0438\u0441\u043B\u0430 \u0438\u043B\u0438 \u043E\u0442\u043C\u0435\u043D\u0438\u0442\u0435 \u0441\u0431\u0440\u043E\u0441.";
      } else {
        feedback.textContent = `\u0421\u0443\u043C\u043C\u0430 \u0432\u0437\u044F\u0442\u043E\u043A \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C ${expected}. \u0418\u0441\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u0447\u0438\u0441\u043B\u0430 \u0432 \u0442\u0430\u0431\u043B\u0438\u0446\u0435.`;
      }
    } else {
      const bonusAvailable = valid && rounds[round].some(
        (data) => hasScore(data) && data.bet === data.take && !data.bonuses
      );
      const reminders = [];
      if (round === 0 && bids === 0) reminders.push("\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u0441\u0442\u0430\u0432\u043A\u0443 \u043B\u044E\u0431\u043E\u0433\u043E \u0438\u0433\u0440\u043E\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043D\u0430\u0447\u0430\u0442\u044C.");
      if (discarded) reminders.push(`\u0421\u0431\u0440\u043E\u0448\u0435\u043D\u043E \u0432\u0437\u044F\u0442\u043E\u043A: ${discarded}.`);
      if (bonusAvailable) reminders.push("\u0415\u0441\u043B\u0438 \u0435\u0441\u0442\u044C \u0431\u043E\u043D\u0443\u0441\u044B \u0437\u0430 \u043A\u0430\u0440\u0442\u044B, \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \xAB+\xBB.");
      feedback.textContent = reminders.join(" ");
    }
    const started = bidding ? bids > 0 : rounds[round]?.some((data) => data?.take != null);
    next.querySelector("span").textContent = !complete && started ? "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C \u0432\u0432\u043E\u0434" : bidding ? "\u0412\u043D\u0435\u0441\u0442\u0438 \u0441\u0442\u0430\u0432\u043A\u0438" : !complete ? "\u0412\u043D\u0435\u0441\u0442\u0438 \u0432\u0437\u044F\u0442\u043A\u0438" : !valid ? "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0432\u0437\u044F\u0442\u043A\u0438" : reviewing && GameData.allRoundsValid ? "\u041A \u0438\u0442\u043E\u0433\u0430\u043C" : editing ? `\u041A \u0440\u0430\u0443\u043D\u0434\u0443 ${latest + 1}` : last ? "\u0417\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u0438\u0433\u0440\u0443" : "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0440\u0430\u0443\u043D\u0434";
  }
  historyLink.addEventListener("click", () => {
    history2.querySelector("#history-content").replaceChildren(...Array.from(ranking.children, (item) => item.cloneNode(true)));
    history2.showModal();
  });
  const switcher = root.querySelector("#round-switcher");
  const roundChoice = document.querySelector("#round-choice");
  const progress = root.querySelector(".progress");
  switcher.addEventListener("click", () => {
    roundChoice.append(progress);
    roundChoice.showModal();
  });
  roundChoice.addEventListener("close", () => root.querySelector(".title-row").after(progress));
  steps.forEach((step, i) => {
    step.addEventListener("click", () => {
      location.search = `?round=${i + 1}`;
    });
  });
  rows.forEach((row, i) => {
    for (const button of row.querySelectorAll("[data-entry]")) {
      button.addEventListener("click", () => edit(i, button.dataset.entry));
    }
  });
  function setDiscarded(amount) {
    if (!GameData.setDiscarded(round, amount)) return false;
    update();
    if (feedback.classList.contains("error")) feedback.scrollIntoView({ block: "nearest" });
    return true;
  }
  discardButton.addEventListener("click", () => {
    const { discarded, pendingDiscards } = roundStatus(round);
    if (discarded) setDiscarded(0);
    else if (pendingDiscards > 1) correctTricks();
    else setDiscarded(1);
  });
  confirmDiscard.addEventListener("click", () => {
    if (!setDiscarded(roundStatus(round).pendingDiscards)) return;
    correction.close();
    picker.close();
  });
  next.addEventListener("click", () => {
    const bid = missing("bet");
    if (bid !== -1) return edit(bid, "bet");
    const take = missing("take");
    if (take !== -1) return edit(take, "take");
    if (!roundStatus(round).valid) {
      correctTricks();
    } else if (reviewing && GameData.allRoundsValid) {
      if (GameData.markComplete()) location.replace(getUrl("/results/"));
    } else if (editing) {
      location.search = `?round=${GameData.currentRound + 1}`;
    } else if (last) {
      finish.showModal();
    } else if (GameData.advance(round)) {
      location.search = `?round=${round + 2}`;
    }
  });
  finish.querySelector("#confirm-finish").addEventListener("click", () => {
    if (GameData.markComplete()) location.href = getUrl("/results/");
  });
  update();
}
