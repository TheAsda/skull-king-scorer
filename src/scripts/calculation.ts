import { GameData, hasScore } from './game-data.js';
import { signed } from './labels.js';

export function calculateScore(
  round: number,
  bet: number,
  take: number,
  bonuses = 0
) {
  if (bet === 0) {
    const stake = 10 * GameData.state.roundsCards[round];
    return take === 0 ? stake + bonuses : -stake;
  }
  return take === bet ? bet * 20 + bonuses : -10 * Math.abs(bet - take);
}

export function roundScore(round: number, player: number) {
  const data = GameData.state.rounds[round]?.[player];
  return hasScore(data)
    ? calculateScore(round, data.bet, data.take, data.bonuses)
    : null;
}

export function calculateTotalScore(player: number, end = GameData.state.rounds.length) {
  let total = 0;
  for (let round = 0; round < end; round++) {
    total += roundScore(round, player) ?? 0;
  }
  return total;
}

export function standings(end: number) {
  const sorted = GameData.state.players.map((name, index) => ({
    name,
    index,
    total: calculateTotalScore(index, end),
    scores: Array.from({ length: end }, (_, i) => {
      const points = roundScore(i, index);
      return {
        value: points === null ? '–' : signed(points),
        loss: points !== null && points < 0,
      };
    }),
  })).sort((a, b) => b.total - a.total);
  return sorted.map(player => ({
    ...player,
    rank: sorted.findIndex(other => other.total === player.total) + 1,
  }));
}
