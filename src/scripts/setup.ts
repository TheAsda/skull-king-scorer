import { GameData } from './game-data.js';

export const formats = {
  classic: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  short: [5, 5, 5, 5, 5],
  late: [6, 7, 8, 9, 10],
};

// Setup is only a draft until the scorekeeper actually starts the game.
const key = 'skull-king-setup';
export const draft: { cards: number[]; names: string[]; count: number; firstLead?: number } =
  JSON.parse(sessionStorage.getItem(key) ?? 'null') ?? {
    cards: GameData.state.roundsCards.length ? GameData.state.roundsCards : formats.classic,
    names: [...GameData.state.players],
    count: GameData.state.players.length || 4,
    firstLead: GameData.state.firstLead,
  };

export function saveDraft() {
  sessionStorage.setItem(key, JSON.stringify(draft));
}

export function startGame() {
  GameData.startGame(draft.names.slice(0, draft.count).map((name, index) =>
    name.trim() || `Игрок ${index + 1}`
  ), draft.cards, draft.firstLead);
  sessionStorage.removeItem(key);
}
