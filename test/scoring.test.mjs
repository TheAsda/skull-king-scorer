import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

// Exercise the modules Eleventy actually ships. Reloads share an in-memory save.
const storage = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  },
});
const { GameData, availableTricks, leadSeat, roundStatus } = await import('../public/scripts/game-data.js');
const { calculateScore, calculateTotalScore, roundScore, standings } = await import('../public/scripts/calculation.js');
const names = ['Катя', 'Ваня'];
const entry = (bet, take, bonuses = 0) => ({ bet, take, bonuses });

beforeEach(() => {
  GameData.startGame(names, [5, 6, 7]);
});

// A migration test loads a different save in its own copy of the game module.
function useLegacySave(t, data) {
  const previous = storage.get('gameData-v2');
  t.after(() => storage.set('gameData-v2', previous));
  storage.set('gameData-v2', JSON.stringify(data));
}

test('exact bids, misses, zero bids and conditional bonuses', () => {
  assert.equal(calculateScore(0, 2, 2, 30), 70);
  assert.equal(calculateScore(0, 2, 5, 30), -30);
  assert.equal(calculateScore(0, 3, 1), -20);
  assert.equal(calculateScore(1, 0, 0, 20), 80);
  assert.equal(calculateScore(1, 0, 1, 20), -60);
});

test('a zero bid and an unfilled seat survive a reload without scoring', async () => {
  GameData.savePlayer(0, 1, entry(0, null));
  const reloaded = await import('../public/scripts/game-data.js?partial');
  assert.deepEqual(reloaded.GameData.state.rounds[0], [null, entry(0, null)]);
  assert.equal(reloaded.roundStatus(0).bids, 1);
  assert.equal(reloaded.roundStatus(0).valid, false);
  assert.equal(roundScore(0, 1), null);
  assert.equal(calculateTotalScore(1), 0);
});

test('the bid sum counts tricks called, separate from people who bid and tricks taken', () => {
  GameData.savePlayer(0, 0, entry(0, null));
  GameData.savePlayer(0, 1, entry(4, 5));
  const status = roundStatus(0);
  assert.equal(status.bids, 2);
  assert.equal(status.bidTotal, 4);
  assert.equal(status.tricks, 5);
  assert.equal(status.valid, false);
});

test('tied leaders share a place while round history preserves seat identities and totals', () => {
  GameData.startGame(['Катя', 'Ваня', 'Аня'], [5, 6]);
  GameData.savePlayer(0, 0, entry(3, 1));
  GameData.savePlayer(0, 1, entry(2, 2));
  GameData.savePlayer(0, 2, entry(2, 2));
  GameData.advance(0);
  GameData.savePlayer(1, 0, entry(6, 6, 30));
  GameData.savePlayer(1, 1, entry(1, 0));
  GameData.savePlayer(1, 2, entry(0, 0));
  assert.deepEqual(standings(1).map(p => [p.name, p.index, p.rank, p.total]), [
    ['Ваня', 1, 1, 40], ['Аня', 2, 1, 40], ['Катя', 0, 3, -20],
  ]);
  assert.deepEqual(standings(2).map(p => p.total), [130, 100, 30]);
  assert.deepEqual(standings(2)[0].scores.map(s => s.value), ['−20', '+150']);
  assert.deepEqual(GameData.state.players, ['Катя', 'Ваня', 'Аня']);
});

test('a rematch keeps the table and format, resets scores and flags, and persists', async () => {
  GameData.startGame(names, [3]);
  GameData.setDiscarded(0, 1);
  GameData.savePlayer(0, 0, entry(2, 2, 20));
  GameData.savePlayer(0, 1, entry(0, 0));
  GameData.markComplete();
  GameData.startGame(GameData.state.players, GameData.state.roundsCards);
  const rematch = await import('../public/scripts/game-data.js?rematch');
  assert.deepEqual(rematch.GameData.state, {
    players: names, roundsCards: [3], rounds: [[]], discarded: [],
    gameInProgress: true, gameFinished: false,
  });
  assert.equal(roundScore(0, 0), null);
});

test('the Kraken accounts for exactly one trick and cannot fill a missing seat', () => {
  GameData.savePlayer(0, 0, entry(4, 4));
  GameData.setDiscarded(0, 1);
  assert.equal(roundStatus(0).valid, false);
  GameData.savePlayer(0, 1, entry(0, 0));
  assert.equal(roundStatus(0).valid, true);
  GameData.setDiscarded(0, 0);
  assert.equal(roundStatus(0).valid, false);
  GameData.savePlayer(0, 1, entry(0, 1));
  assert.equal(roundStatus(0).valid, true);
});

test('a short round needs an explicit discard count before advancing, even after a reload', async () => {
  GameData.savePlayer(0, 0, entry(2, 2));
  assert.equal(roundStatus(0).pendingDiscards, 0);
  GameData.savePlayer(0, 1, entry(1, 1));
  assert.equal(roundStatus(0).pendingDiscards, 2);
  GameData.advance(0);
  assert.equal(GameData.state.rounds.length, 1);
  const pending = await import('../public/scripts/game-data.js?pending');
  assert.equal(pending.roundStatus(0).valid, false);
  assert.equal(pending.roundStatus(0).pendingDiscards, 2);

  GameData.setDiscarded(0, 2);
  assert.equal(availableTricks(0, 0), 2);
  assert.equal(roundStatus(0).valid, true);
  GameData.advance(0);
  const confirmed = await import('../public/scripts/game-data.js?confirmed');
  assert.equal(confirmed.GameData.currentRound, 1);
  assert.equal(confirmed.roundStatus(0).discarded, 2);
  assert.equal(confirmed.roundStatus(0).pendingDiscards, 0);
});

test('changing the trick total reopens confirmation without disturbing later rounds', () => {
  GameData.savePlayer(0, 0, entry(2, 2));
  GameData.savePlayer(0, 1, entry(1, 1));
  GameData.setDiscarded(0, 2);
  GameData.advance(0);
  GameData.savePlayer(1, 0, entry(0, null));
  GameData.savePlayer(0, 0, entry(2, 1));
  assert.equal(GameData.currentRound, 0);
  assert.equal(roundStatus(0).pendingDiscards, 3);
  GameData.setDiscarded(0, 3);
  assert.equal(GameData.currentRound, 1);
  assert.deepEqual(GameData.state.rounds[1], [entry(0, null)]);
  GameData.setDiscarded(0, 0);
  assert.equal(roundStatus(0).valid, false);
  assert.equal(availableTricks(0, 0), 4);
});

test('a fully discarded hand can finish only after confirmation and keeps the original zero-bid stakes', () => {
  GameData.startGame(names, [5]);
  GameData.savePlayer(0, 0, entry(0, 0));
  GameData.savePlayer(0, 1, entry(2, 0));
  GameData.markComplete();
  assert.equal(GameData.state.gameFinished, false);
  GameData.setDiscarded(0, 5);
  assert.equal(roundStatus(0).expected, 0);
  assert.deepEqual([roundScore(0, 0), roundScore(0, 1)], [50, -20]);
  GameData.markComplete();
  assert.equal(GameData.state.gameFinished, true);
});

test('excess tricks cannot be accepted as discards', () => {
  GameData.savePlayer(0, 0, entry(3, 3));
  GameData.savePlayer(0, 1, entry(3, 3));
  assert.equal(roundStatus(0).pendingDiscards, 0);
  for (const n of [-1, 1.5, 2, 6]) GameData.setDiscarded(0, n);
  assert.equal(roundStatus(0).discarded, 0);
  assert.equal(roundStatus(0).valid, false);
  GameData.advance(0);
  assert.equal(GameData.state.rounds.length, 1);
});

test('editing puts only the current seat’s tricks back into the available pool', () => {
  GameData.savePlayer(0, 0, entry(1, 3));
  GameData.savePlayer(0, 1, entry(1, 2));
  assert.equal(availableTricks(0, 0), 3);
  assert.equal(availableTricks(0, 1), 2);
  GameData.setDiscarded(0, 1);
  assert.equal(availableTricks(0, 1), 1);
});

test('lead tracking is optional, rotates through the seats, and survives reloads', async () => {
  assert.equal(leadSeat(2), null);
  GameData.startGame([...names, 'Оля'], [1, 2, 3, 4], 2);
  assert.deepEqual([0, 1, 2, 3].map(leadSeat), [2, 0, 1, 2]);
  const saved = await import('../public/scripts/game-data.js?lead');
  assert.equal(saved.leadSeat(1), 0);
});

test('moving a trick saves both players together, keeps the budget, and recalculates both scores', async () => {
  GameData.startGame(names, [1]);
  GameData.savePlayer(0, 0, entry(1, 1, 20));
  GameData.savePlayer(0, 1, entry(0, 0));
  assert.equal(roundScore(0, 0), 40);
  GameData.transferTrick(0, 0, 1);
  assert.deepEqual([roundScore(0, 0), roundScore(0, 1)], [-10, -10]);
  GameData.transferTrick(0, 0, 1);
  const saved = await import('../public/scripts/game-data.js?transfer');
  assert.equal(saved.roundStatus(0).valid, true);
  assert.deepEqual(saved.GameData.state.rounds[0], [entry(1, 0, 20), entry(0, 1)]);
  GameData.transferTrick(0, 1, 0);
  assert.equal(roundScore(0, 0), 40);
});

test('zero fill waits for all bids and an exhausted trick budget, and preserves existing scores', async () => {
  GameData.startGame([...names, 'Оля'], [3]);
  GameData.savePlayer(0, 0, entry(2, 2, 40));
  GameData.savePlayer(0, 1, entry(1, null));
  GameData.setDiscarded(0, 1);
  GameData.fillZeroTricks(0);
  assert.equal(GameData.state.rounds[0][1].take, null);
  GameData.setDiscarded(0, 0);
  GameData.savePlayer(0, 2, entry(0, null));
  GameData.fillZeroTricks(0);
  assert.equal(GameData.state.rounds[0][1].take, null);
  GameData.setDiscarded(0, 1);
  GameData.fillZeroTricks(0);
  const saved = await import('../public/scripts/game-data.js?zero-fill');
  assert.equal(saved.roundStatus(0).valid, true);
  assert.deepEqual(saved.GameData.state.rounds[0], [entry(2, 2, 40), entry(1, 0), entry(0, 0)]);
});

test('a finished game can be reopened, corrected and finished again without losing later rounds', async () => {
  GameData.startGame(names, [2, 3]);
  GameData.savePlayer(0, 0, entry(1, 1));
  GameData.savePlayer(0, 1, entry(1, 1));
  GameData.advance(0);
  GameData.savePlayer(1, 0, entry(0, 0));
  GameData.savePlayer(1, 1, entry(3, 3));
  GameData.markComplete();
  GameData.reopen();
  const active = await import('../public/scripts/game-data.js?reopened');
  assert.equal(active.GameData.state.reviewing, true);
  assert.equal(active.GameData.state.gameInProgress, true);
  assert.equal(active.GameData.state.gameFinished, false);
  GameData.savePlayer(0, 0, entry(1, 1, 40));
  GameData.markComplete();
  assert.deepEqual(standings(2).map(player => player.total), [90, 80]);
  assert.equal(GameData.state.reviewing, undefined);
  assert.equal(GameData.state.gameFinished, true);
});

test('correcting a past round preserves later entries, updates totals and resumes at the right round', () => {
  GameData.savePlayer(0, 0, entry(3, 3));
  GameData.savePlayer(0, 1, entry(2, 2));
  GameData.advance(0);
  GameData.savePlayer(1, 0, entry(2, 2));
  GameData.savePlayer(1, 1, entry(4, 4));
  GameData.advance(1);
  assert.equal(GameData.currentRound, 2);
  GameData.savePlayer(0, 0, entry(3, 2));
  assert.equal(GameData.currentRound, 0);
  assert.equal(roundStatus(0).discarded, 0);
  GameData.savePlayer(0, 1, entry(2, 3));
  assert.equal(GameData.currentRound, 2);
  assert.equal(calculateTotalScore(0, 1), -10);
  assert.equal(calculateTotalScore(0), 30);
  assert.equal(calculateTotalScore(1), 70);
});

test('legacy saves infer discards only on rounds the scorer confirmed', async (t) => {
  useLegacySave(t, {
    gameInProgress: true, gameFinished: false, players: names, roundsCards: [5, 6],
    rounds: [[entry(3, 3), entry(1, 1)], [entry(4, 4), entry(1, 1)]],
  });
  const legacy = await import('../public/scripts/game-data.js?legacy');
  assert.equal(legacy.roundStatus(0).valid, true);
  assert.equal(legacy.roundStatus(0).discarded, 1);
  assert.equal(legacy.roundStatus(1).discarded, 0);
  assert.equal(legacy.roundStatus(1).valid, false);
});

test('older completed games preserve multiple discards when reopened', async (t) => {
  useLegacySave(t, {
    gameInProgress: false, gameFinished: true, players: names, roundsCards: [5, 6],
    rounds: [[entry(2, 2), entry(1, 1)], [entry(0, 0), entry(0, 0)]],
  });
  const legacy = await import('../public/scripts/game-data.js?finished-discards');
  legacy.GameData.reopen();
  assert.equal(legacy.GameData.currentRound, 1);
  assert.deepEqual(legacy.GameData.state.discarded, [2, 6]);
  assert.equal(legacy.roundStatus(1).valid, true);
});

test('an explicit Kraken flag survives migration even on the current round', async (t) => {
  useLegacySave(t, {
    gameInProgress: true, gameFinished: false, players: names, roundsCards: [5],
    rounds: [[entry(4, 4), entry(0, 0)]], kraken: [true],
  });
  const flagged = await import('../public/scripts/game-data.js?flagged');
  assert.equal(flagged.roundStatus(0).discarded, 1);
  assert.equal(flagged.roundStatus(0).valid, true);
  flagged.GameData.setDiscarded(0, 0);
  const restored = await import('../public/scripts/game-data.js?removed-flag');
  assert.equal(restored.roundStatus(0).valid, false);
  assert.equal(restored.roundStatus(0).pendingDiscards, 1);
});

test('an outdated results page cannot replace bids entered in a rematch', async (t) => {
  const previousLocation = globalThis.location;
  const reload = t.mock.fn();
  globalThis.location = { reload };
  t.after(() => {
    if (previousLocation) globalThis.location = previousLocation;
    else delete globalThis.location;
  });
  GameData.startGame(names, [1]);
  GameData.savePlayer(0, 0, entry(1, 1));
  GameData.savePlayer(0, 1, entry(0, 0));
  GameData.markComplete();
  const { GameData: oldResults } = await import('../public/scripts/game-data.js?old-results');
  const { GameData: oldRematch } = await import('../public/scripts/game-data.js?old-rematch');

  GameData.startGame(names, [1]);
  GameData.savePlayer(0, 0, entry(0, null));
  const active = storage.get('gameData-v2');
  assert.equal(oldResults.reopen(), false);
  assert.equal(oldResults.state.gameFinished, true);
  assert.equal(storage.get('gameData-v2'), active);
  assert.equal(oldRematch.startGame(names, [1]), false);
  assert.equal(storage.get('gameData-v2'), active);
  const { GameData: oldRound } = await import('../public/scripts/game-data.js?old-round');
  GameData.savePlayer(0, 1, entry(1, null));
  const bothBids = storage.get('gameData-v2');
  assert.equal(oldRound.savePlayer(0, 1, entry(0, null)), false);
  assert.equal(storage.get('gameData-v2'), bothBids);
  assert.equal(reload.mock.callCount(), 3);
});

test('an unreadable draft falls back to the current game without changing the saved scores', async (t) => {
  GameData.savePlayer(0, 0, entry(1, 1));
  const active = storage.get('gameData-v2');
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  const drafts = new Map();
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: key => drafts.get(key) ?? null,
      removeItem: key => drafts.delete(key),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
    else delete globalThis.sessionStorage;
  });
  for (const [i, invalid] of ['{', '{}', '{"cards":[],"names":[],"count":3}'].entries()) {
    drafts.set('skull-king-setup', invalid);
    const { draft } = await import(`../public/scripts/setup.js?invalid=${i}`);
    assert.deepEqual(draft.names, names);
    assert.deepEqual(draft.cards, [5, 6, 7]);
    assert.equal(drafts.size, 0);
    assert.equal(storage.get('gameData-v2'), active);
  }
});
