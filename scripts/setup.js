import { GameData } from "./game-data.js";
export const formats = {
  classic: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  short: [5, 5, 5, 5, 5],
  late: [6, 7, 8, 9, 10]
};
const key = "skull-king-setup";
function loadDraft() {
  const raw = sessionStorage.getItem(key);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (Array.isArray(value?.cards) && value.cards.length > 0 && value.cards.length <= 10 && value.cards.every((n) => Number.isInteger(n) && n >= 1 && n <= 10) && Array.isArray(value.names) && value.names.every((name) => typeof name === "string") && Number.isInteger(value.count) && value.count >= 2 && value.count <= 8 && (value.firstLead == null || Number.isInteger(value.firstLead) && value.firstLead >= 0 && value.firstLead < value.count)) {
      return value;
    }
  } catch {
  }
  sessionStorage.removeItem(key);
  return null;
}
export const draft = loadDraft() ?? {
  cards: [...GameData.state.roundsCards.length ? GameData.state.roundsCards : formats.classic],
  names: [...GameData.state.players],
  count: GameData.state.players.length || 4,
  firstLead: GameData.state.firstLead
};
export function saveDraft() {
  sessionStorage.setItem(key, JSON.stringify(draft));
}
export function startGame() {
  const names = draft.names.slice(0, draft.count).map(
    (name, index) => name.trim() || `\u0418\u0433\u0440\u043E\u043A ${index + 1}`
  );
  if (!GameData.startGame(names, draft.cards, draft.firstLead)) return false;
  sessionStorage.removeItem(key);
  return true;
}
