import { GameData, availableTricks, hasScore, roundStatus } from "./game-data.js";
import { calculateScore } from "./calculation.js";
import { count, signed } from "./labels.js";
const labels = { bet: "\u0421\u0442\u0430\u0432\u043A\u0430", take: "\u0412\u0437\u044F\u0442\u043A\u0438" };
export function setupEntry(round, update, correctTricks) {
  const { players, roundsCards, rounds } = GameData.state;
  const cards = roundsCards[round];
  const picker = document.querySelector("#picker");
  const numbers = picker.querySelector("#numbers");
  const clear = picker.querySelector("#clear");
  const remaining = picker.querySelector("#remaining");
  const upNext = picker.querySelector("#up-next");
  const zeroRest = picker.querySelector("#zero-rest");
  const adjust = picker.querySelector("#adjust-tricks");
  const rows = document.querySelectorAll(".sheet tbody tr");
  const bonus = document.querySelector("#bonus");
  const amount = bonus.querySelector("#amount");
  const undo = bonus.querySelector("#subtract");
  let seat = 0;
  let field = "bet";
  let pendingOne = false;
  function entry() {
    return rounds[round]?.[seat] ?? { bet: null, take: null, bonuses: 0 };
  }
  function nextBlank() {
    for (let offset = 1; offset < players.length; offset++) {
      const next = (seat + offset) % players.length;
      if (rounds[round]?.[next]?.[field] == null) return next;
    }
    return null;
  }
  function displaySeat(dialog) {
    const emblem = dialog.querySelector(".emblem");
    emblem.setAttribute("class", `emblem seat-${seat}`);
    emblem.querySelector("use").setAttribute("href", `#seat-${seat}`);
    const title = dialog.querySelector("h2");
    title.textContent = players[seat];
    return title;
  }
  function displayPicker() {
    pendingOne = false;
    rows.forEach((row, i) => row.classList.toggle("active", i === seat));
    const title = displaySeat(picker);
    const label = field === "take" && entry().bet != null ? `\u0412\u0437\u044F\u0442\u043A\u0438 \xB7 \u0441\u0442\u0430\u0432\u043A\u0430 ${entry().bet}` : `${labels[field]} \xB7 ${count(cards, "\u043A\u0430\u0440\u0442\u0430", "\u043A\u0430\u0440\u0442\u044B", "\u043A\u0430\u0440\u0442")}`;
    picker.querySelector("#picker-label").textContent = label;
    const current = entry()[field];
    const { expected, bidTotal, bids, valid } = roundStatus(round);
    const recorded = field === "bet" ? bids : rounds[round].filter((data) => data?.take != null).length;
    picker.querySelector("#position").textContent = current === null ? `\u0412\u0432\u043E\u0434 ${recorded + 1} \u0438\u0437 ${players.length}` : `\u041C\u0435\u0441\u0442\u043E ${seat + 1} \u0438\u0437 ${players.length}`;
    const left = availableTricks(round, seat);
    remaining.hidden = false;
    remaining.classList.toggle("error", field === "take" && left < 0);
    if (field === "bet") remaining.textContent = `\u0421\u0443\u043C\u043C\u0430 \u0441\u0442\u0430\u0432\u043E\u043A \xB7 ${bidTotal}`;
    else if (left < 0) remaining.textContent = `\u041B\u0438\u0448\u043D\u0438\u0445 \u0432\u0437\u044F\u0442\u043E\u043A: ${-left}`;
    else if (valid) remaining.textContent = `\u0420\u0430\u0441\u043F\u0440\u0435\u0434\u0435\u043B\u0435\u043D\u044B \u0432\u0441\u0435 \u0432\u0437\u044F\u0442\u043A\u0438: ${expected} \u0438\u0437 ${expected}`;
    else remaining.textContent = `${left === 1 ? "\u041E\u0441\u0442\u0430\u043B\u0430\u0441\u044C" : "\u041E\u0441\u0442\u0430\u043B\u043E\u0441\u044C"} ${left} \u0438\u0437 ${expected}`;
    const next = nextBlank();
    adjust.hidden = field !== "take" || left >= cards;
    const transfer = valid && left < expected;
    adjust.classList.toggle("transfer", transfer);
    adjust.querySelector("span").textContent = transfer ? "\u041F\u0435\u0440\u0435\u043D\u0435\u0441\u0442\u0438 \u0432\u0437\u044F\u0442\u043A\u0443 \u0441\u044E\u0434\u0430" : "\u0418\u0441\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u0432\u0437\u044F\u0442\u043A\u0438";
    zeroRest.hidden = field !== "take" || left !== 0 || current !== null || next === null;
    upNext.textContent = current !== null ? "\u041F\u0440\u0430\u0432\u043A\u0430 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F" : next === null ? "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0432\u0432\u043E\u0434" : `\u0414\u0430\u043B\u0435\u0435 \u2014 ${players[next]}`;
    clear.hidden = current === null;
    for (const button of numbers.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(Number(button.value) === current));
      button.disabled = field === "take" && Number(button.value) > Math.max(0, left);
    }
    if (!picker.open) picker.showModal();
    title.focus({ preventScroll: true });
  }
  function choose(value) {
    if (value !== null && numbers.querySelector(`[value="${value}"]`).disabled) return;
    const wasEmpty = entry()[field] === null;
    const data = { ...entry(), [field]: value };
    if (!GameData.savePlayer(round, seat, data)) return;
    update();
    const next = nextBlank();
    if (value !== null && wasEmpty && next !== null) {
      seat = next;
      displayPicker();
      return;
    }
    picker.close();
  }
  for (let i = 0; i <= cards; i++) {
    const button = document.createElement("button");
    button.value = button.textContent = String(i);
    button.addEventListener("click", () => choose(i));
    numbers.append(button);
  }
  const columns = Math.ceil((cards + 1) / Math.ceil((cards + 1) / 5));
  numbers.style.setProperty("--columns", String(columns));
  clear.addEventListener("click", () => choose(null));
  adjust.addEventListener("click", () => {
    const { valid, expected } = roundStatus(round);
    correctTricks(valid && availableTricks(round, seat) < expected ? seat : void 0);
  });
  zeroRest.addEventListener("click", () => {
    if (!GameData.fillZeroTricks(round)) return;
    update();
    picker.close();
  });
  picker.addEventListener("close", () => {
    rows.forEach((row) => row.classList.remove("active"));
  });
  function move(offset) {
    seat = (seat + offset + players.length) % players.length;
    displayPicker();
  }
  picker.querySelector("#prior-seat").addEventListener("click", () => move(-1));
  picker.querySelector("#next-seat").addEventListener("click", () => move(1));
  picker.addEventListener("focusin", () => {
    if (pendingOne) upNext.textContent = entry()[field] === null ? "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0438\u0441\u043B\u043E" : "\u041F\u0440\u0430\u0432\u043A\u0430 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F";
    pendingOne = false;
  });
  picker.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (!/^\d$/.test(event.key) || Number(event.key) > cards) return;
    event.preventDefault();
    if (event.key === "1" && numbers.querySelector('[value="10"]:enabled')) {
      const one = numbers.querySelector('[value="1"]');
      one.focus();
      pendingOne = true;
      upNext.textContent = "Enter \u2014 1 \xB7 0 \u2014 10";
      return;
    }
    const ten = pendingOne && event.key === "0";
    choose(ten ? 10 : Number(event.key));
  });
  const parts = [];
  let initialBonus = 0;
  function previewScore() {
    const data = entry();
    if (!hasScore(data)) return;
    const base = calculateScore(round, data.bet, data.take);
    bonus.querySelector("#base-points").textContent = `\u0417\u0430 \u0441\u0442\u0430\u0432\u043A\u0443 ${data.bet} \u0443\u0436\u0435 \u043D\u0430\u0447\u0438\u0441\u043B\u0435\u043D\u043E ${signed(base)}`;
    const valid = amount.validity.valid;
    amount.setAttribute("aria-invalid", String(!valid));
    bonus.querySelector("#amount-error").textContent = valid ? "" : "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0446\u0435\u043B\u043E\u0435 \u0447\u0438\u0441\u043B\u043E \u043E\u0442 0 \u0434\u043E 999.";
    bonus.querySelector('[type="submit"]').disabled = !valid;
    const value = Number(amount.value);
    bonus.querySelector("#reset").disabled = valid && !value;
    bonus.querySelector("output").value = valid ? signed(base + value) : "\u2013";
    const last = parts.at(-1) ?? Math.min(10, value);
    undo.disabled = !parts.length && (!valid || !value);
    undo.textContent = parts.length ? `\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C +${last}` : undo.disabled ? "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C" : `\u0412\u044B\u0447\u0435\u0441\u0442\u044C ${last}`;
    const terms = initialBonus ? [initialBonus, ...parts] : parts;
    bonus.querySelector("#sum-parts").textContent = terms.length > 1 ? terms.join(" + ") : "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0438\u043B\u0438 \u0441\u043B\u043E\u0436\u0438\u0442\u0435";
  }
  function changeAmount(delta) {
    parts.push(delta);
    amount.value = String(Number(amount.value) + delta);
    previewScore();
  }
  function resetParts() {
    parts.length = 0;
    initialBonus = Number(amount.value);
    previewScore();
  }
  bonus.querySelectorAll(".increments button, .bonus-guide button").forEach((button) => {
    button.addEventListener("click", () => changeAmount(Number(button.value)));
  });
  bonus.querySelector("#reset").addEventListener("click", () => {
    amount.value = "";
    resetParts();
  });
  undo.addEventListener("click", () => {
    if (parts.length) amount.value = String(Number(amount.value) - parts.pop());
    else {
      initialBonus = Math.max(0, initialBonus - 10);
      amount.value = String(initialBonus);
    }
    previewScore();
  });
  amount.addEventListener("input", resetParts);
  amount.addEventListener("focus", () => amount.select());
  bonus.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!GameData.savePlayer(round, seat, { ...entry(), bonuses: Number(amount.value) })) return;
    update();
    bonus.close();
  });
  return function edit(player, key) {
    seat = player;
    if (key === "bonuses") {
      displaySeat(bonus);
      amount.value = entry().bonuses ? String(entry().bonuses) : "";
      resetParts();
      bonus.showModal();
    } else {
      field = key;
      displayPicker();
    }
  };
}
