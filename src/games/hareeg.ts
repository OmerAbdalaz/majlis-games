import type { PlayerNum } from '../types/games';

export type HareegSuit = 'clubs' | 'diamonds' | 'hearts' | 'spades';

export interface HareegCard {
  id: number;
  suit: HareegSuit;
  rank: number;
}

export interface HareegState {
  hands: Record<'p1' | 'p2', HareegCard[]>;
  drawPile: HareegCard[];
  table: HareegCard[];
  captured: Record<'p1' | 'p2', HareegCard[]>;
  basras: Record<'p1' | 'p2', number>;
  turn: PlayerNum;
  lastCapturer: PlayerNum | null;
  winner: PlayerNum | 'draw' | null;
  lastMove: HareegCard | null;
  lastCapturedCount: number;
}

export const HAREEG_SUITS: HareegSuit[] = ['clubs', 'diamonds', 'hearts', 'spades'];

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createDeck(): HareegCard[] {
  let id = 0;
  return shuffle(
    HAREEG_SUITS.flatMap((suit) =>
      Array.from({ length: 13 }, (_, index) => ({ id: id++, suit, rank: index + 1 })),
    ),
  );
}

function dealFour(hands: HareegState['hands'], pile: HareegCard[]) {
  return {
    hands: {
      p1: [...hands.p1, ...pile.slice(0, 4)],
      p2: [...hands.p2, ...pile.slice(4, 8)],
    },
    remaining: pile.slice(8),
  };
}

export function createHareegState(): HareegState {
  const deck = createDeck();
  const dealt = dealFour({ p1: [], p2: [] }, deck);
  const table = dealt.remaining.slice(0, 4);
  return {
    hands: dealt.hands,
    drawPile: dealt.remaining.slice(4),
    table,
    captured: { p1: [], p2: [] },
    basras: { p1: 0, p2: 0 },
    turn: 1,
    lastCapturer: null,
    winner: null,
    lastMove: null,
    lastCapturedCount: 0,
  };
}

function handFor(state: HareegState, player: PlayerNum): HareegCard[] {
  return player === 1 ? state.hands.p1 : state.hands.p2;
}

export function getValidHareegCards(state: HareegState): HareegCard[] {
  return state.winner ? [] : handFor(state, state.turn);
}

function findSumCapture(table: HareegCard[], target: number): number[] {
  const bestBySum = new Map<number, number[]>([[0, []]]);
  table.forEach((card, index) => {
    const value = Math.min(card.rank, 10);
    for (const [sum, indexes] of Array.from(bestBySum.entries()).reverse()) {
      const next = sum + value;
      if (next > target) continue;
      const candidate = [...indexes, index];
      const previous = bestBySum.get(next);
      if (!previous || candidate.length > previous.length) bestBySum.set(next, candidate);
    }
  });
  return bestBySum.get(target) ?? [];
}

function captureIndexes(table: HareegCard[], card: HareegCard): number[] {
  if (card.rank === 11) return table.map((_, index) => index);
  const equalRanks = table
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.rank === card.rank)
    .map(({ index }) => index);
  if (equalRanks.length) return equalRanks;
  if (card.rank > 10) return [];
  return findSumCapture(table, card.rank);
}

function cardPoints(card: HareegCard): number {
  if (card.rank === 1 || card.rank === 11) return 1;
  if (card.suit === 'diamonds' && (card.rank === 7 || card.rank === 10)) return 10;
  if (card.suit === 'clubs' && card.rank === 2) return 2;
  return 0;
}

function score(state: HareegState, player: PlayerNum): number {
  const key = player === 1 ? 'p1' : 'p2';
  const otherKey = player === 1 ? 'p2' : 'p1';
  const cardPointsTotal =
    state.captured[key].reduce((total, card) => total + cardPoints(card), 0) +
    state.basras[key] * 10;
  const majorityBonus =
    state.captured[key].length > state.captured[otherKey].length ? 30 : 0;
  return cardPointsTotal + majorityBonus;
}

export function getHareegScore(state: HareegState, player: PlayerNum): number {
  const key = player === 1 ? 'p1' : 'p2';
  const otherKey = player === 1 ? 'p2' : 'p1';
  const points =
    state.captured[key].reduce((total, card) => total + cardPoints(card), 0) +
    state.basras[key] * 10;
  const majorityBonus =
    state.winner && state.captured[key].length > state.captured[otherKey].length ? 30 : 0;
  return points + majorityBonus;
}

function finishGame(state: HareegState): HareegState {
  const table = [...state.table];
  const captured = {
    p1: [...state.captured.p1],
    p2: [...state.captured.p2],
  };
  const finalCollector =
    state.lastCapturer ?? (state.turn === 1 ? 2 : 1);
  captured[finalCollector === 1 ? 'p1' : 'p2'].push(...table);
  const finalState = { ...state, table: [], captured };
  const p1Score = score(finalState, 1);
  const p2Score = score(finalState, 2);
  return {
    ...finalState,
    winner: p1Score === p2Score ? 'draw' : p1Score > p2Score ? 1 : 2,
  };
}

export function applyHareegMove(state: HareegState, cardId: number): HareegState | null {
  if (state.winner) return null;
  const card = handFor(state, state.turn).find((candidate) => candidate.id === cardId);
  if (!card) return null;

  const playerKey = state.turn === 1 ? 'p1' : 'p2';
  const hands = {
    ...state.hands,
    [playerKey]: state.hands[playerKey].filter((held) => held.id !== card.id),
  };
  const indexes = captureIndexes(state.table, card);
  const capturedCards = indexes.map((index) => state.table[index]);
  const table = state.table.filter((_, index) => !indexes.includes(index));
  const captured = {
    ...state.captured,
    [playerKey]: [...state.captured[playerKey], ...capturedCards, ...(capturedCards.length ? [card] : [])],
  };
  const basras = { ...state.basras };
  if (capturedCards.length > 0 && table.length === 0 && card.rank !== 11) {
    basras[playerKey]++;
  }
  const next: HareegState = {
    ...state,
    hands,
    table: capturedCards.length ? table : [...state.table, card],
    captured,
    basras,
    turn: state.turn === 1 ? 2 : 1,
    lastCapturer: capturedCards.length ? state.turn : state.lastCapturer,
    lastMove: card,
    lastCapturedCount: capturedCards.length,
  };

  if (next.hands.p1.length === 0 && next.hands.p2.length === 0) {
    if (next.drawPile.length > 0) {
      const dealt = dealFour({ p1: [], p2: [] }, next.drawPile);
      next.hands = dealt.hands;
      next.drawPile = dealt.remaining;
    } else {
      return finishGame(next);
    }
  }
  return next;
}

export function getHareegBestMove(state: HareegState): { card: HareegCard } | null {
  const cards = getValidHareegCards(state);
  if (!cards.length) return null;
  return {
    card: cards.reduce((best, card) => {
      const bestCaptures = captureIndexes(state.table, best).length;
      const captures = captureIndexes(state.table, card).length;
      return captures > bestCaptures || (captures === bestCaptures && card.rank === 11)
        ? card
        : best;
    }),
  };
}
