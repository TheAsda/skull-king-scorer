import { Storage } from './storage.js';

export type RoundData = {
  bet: number | null;
  take: number | null;
  bonuses: number;
};

export type State = {
  gameInProgress: boolean;
  players: string[];
  roundsCards: number[];
  rounds: (RoundData | null)[][];
  discarded?: number[];
  gameFinished: boolean;
  reviewing?: boolean;
  firstLead?: number;
};

const gameSave = new Storage('gameData-v2');
const saved = gameSave.get<State & { kraken?: boolean[] }>();
const state: State = saved &&
  typeof saved.gameInProgress === 'boolean' && typeof saved.gameFinished === 'boolean' &&
  Array.isArray(saved.players) && saved.players.every(name => typeof name === 'string') &&
  Array.isArray(saved.roundsCards) && saved.roundsCards.every(n => Number.isInteger(n) && n >= 1 && n <= 10) &&
  Array.isArray(saved.rounds) && saved.rounds.every(row => row == null || Array.isArray(row)) &&
  (!(saved.gameFinished || saved.gameInProgress) || (saved.players.length >= 2 && saved.roundsCards.length))
  ? saved : {
  gameInProgress: false,
  players: [],
  roundsCards: [],
  rounds: [],
  gameFinished: false,
};

// Earlier saves only implied confirmation by advancing or finishing the game.
// Never infer a discard from an unfinished round or from a subsequent edit.
state.discarded ??= state.roundsCards.map((cards, index) => {
  if (saved?.kraken) return saved.kraken[index] ? 1 : 0;
  if (!state.gameFinished && index >= state.rounds.length - 1) return 0;
  const entries = state.rounds[index] ?? [];
  if (!state.players.every((_, i) => hasScore(entries[i]))) return 0;
  const taken = entries.reduce((sum, entry) => sum + (entry?.take ?? 0), 0);
  return Math.max(0, cards - taken);
});
if (saved) delete saved.kraken;

function save(change: () => void) {
  // A different tab may have updated or replaced the game since we loaded it.
  if (!gameSave.isCurrent()) {
    location.reload();
    return false;
  }
  change();
  gameSave.set(state);
  return true;
}

export function hasScore(data: RoundData | null | undefined):
  data is RoundData & { bet: number; take: number } {
  return data?.bet != null && data.take != null;
}

export function roundStatus(index: number) {
  const entries = state.rounds[index] ?? [];
  const bids = entries.filter((entry) => entry?.bet != null).length;
  const bidTotal = entries.reduce((sum, entry) => sum + (entry?.bet ?? 0), 0);
  const tricks = entries.reduce((sum, entry) => sum + (entry?.take ?? 0), 0);
  const complete = state.players.every((_, i) => hasScore(entries[i]));
  const cards = state.roundsCards[index];
  const discarded = state.discarded?.[index] ?? 0;
  const expected = cards - discarded;
  const valid = complete && tricks === expected;
  const pendingDiscards = complete && !valid && tricks < cards ? cards - tricks : 0;
  return { bids, bidTotal, tricks, expected, discarded, pendingDiscards, complete, valid };
}

// An edited value replaces that player's previous tricks in the budget.
export function availableTricks(round: number, player: number) {
  const { expected, tricks } = roundStatus(round);
  return expected - tricks + (state.rounds[round]?.[player]?.take ?? 0);
}

export function leadSeat(round: number) {
  const { firstLead, players } = state;
  if (firstLead == null || firstLead < 0 || firstLead >= players.length) return null;
  return (firstLead + round) % players.length;
}

export const GameData = {
  state,
  get allRoundsValid() {
    return state.roundsCards.every((_, index) => roundStatus(index).valid);
  },
  get currentRound() {
    // An earlier round may have been left half-edited when the app was closed.
    const last = Math.min(state.rounds.length, state.roundsCards.length) - 1;
    for (let i = 0; i < last; i++) {
      if (!roundStatus(i).valid) return i;
    }
    return Math.max(0, last);
  },
  startGame(players: string[], roundsCards: number[], firstLead?: number) {
    return save(() => {
      state.players = players;
      if (firstLead == null) delete state.firstLead;
      else state.firstLead = firstLead;
      state.roundsCards = roundsCards;
      state.rounds = [[]];
      state.discarded = [];
      state.gameInProgress = true;
      state.gameFinished = false;
      delete state.reviewing;
    });
  },
  savePlayer(round: number, player: number, data: RoundData) {
    return save(() => {
      state.rounds[round] ??= [];
      state.rounds[round][player] = data;
    });
  },
  fillZeroTricks(round: number) {
    const { expected, tricks, bids } = roundStatus(round);
    if (tricks !== expected || bids !== state.players.length) return false;
    return save(() => {
      for (const entry of state.rounds[round]) {
        if (entry && entry.take === null) entry.take = 0;
      }
    });
  },
  transferTrick(round: number, from: number, to: number) {
    const data = state.rounds[round];
    const giver = data?.[from];
    const receiver = data?.[to];
    if (from === to || !hasScore(giver) || !hasScore(receiver) || giver.take < 1 || !roundStatus(round).valid) return false;
    return save(() => {
      giver.take--;
      receiver.take++;
    });
  },
  setDiscarded(round: number, amount: number) {
    if (!Number.isInteger(amount) || amount < 0 || amount > state.roundsCards[round]) return false;
    if (amount > 1 && amount !== roundStatus(round).pendingDiscards) return false;
    return save(() => {
      state.discarded ??= [];
      state.discarded[round] = amount;
    });
  },
  advance(round: number) {
    if (!roundStatus(round).valid || round + 1 >= state.roundsCards.length) return false;
    return save(() => {
      state.rounds[round + 1] ??= [];
    });
  },
  reopen() {
    return save(() => {
      state.gameFinished = false;
      state.gameInProgress = true;
      state.reviewing = true;
    });
  },
  markComplete() {
    if (!this.allRoundsValid) return false;
    return save(() => {
      delete state.reviewing;
      state.gameFinished = true;
      state.gameInProgress = false;
    });
  },
};
