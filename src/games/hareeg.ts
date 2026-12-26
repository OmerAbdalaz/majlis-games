import type { PlayerNum } from '../types/games';

export type HareegColor = 'red' | 'green' | 'blue' | 'yellow';
export type HareegValue = number | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wildDraw4';

export interface HareegCard {
  id: number;
  color: HareegColor | null;
  value: HareegValue;
}

export interface HareegState {
  hands: Record<'p1' | 'p2', HareegCard[]>;
  drawPile: HareegCard[];
  discardPile: HareegCard[];
  currentColor: HareegColor;
  turn: PlayerNum;
  direction: 1 | -1;
  pendingDraw: number;
  drawnCardId: number | null;
  winner: PlayerNum | null;
  lastMove: HareegCard | null;
}

export const HAREEG_COLORS: HareegColor[] = ['red', 'green', 'blue', 'yellow'];

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createDeck(): HareegCard[] {
  const cards: HareegCard[] = [];
  let id = 0;
  for (const color of HAREEG_COLORS) {
    cards.push({ id: id++, color, value: 0 });
    for (let copy = 0; copy < 2; copy++) {
      for (let number = 1; number <= 9; number++) {
        cards.push({ id: id++, color, value: number });
      }
      for (const value of ['skip', 'reverse', 'draw2'] as const) {
        cards.push({ id: id++, color, value });
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    cards.push({ id: id++, color: null, value: 'wild' });
    cards.push({ id: id++, color: null, value: 'wildDraw4' });
  }
  return shuffle(cards);
}

export function createHareegState(): HareegState {
  const deck = createDeck();
  const p1 = deck.splice(0, 7);
  const p2 = deck.splice(0, 7);
  const startIndex = deck.findIndex((card) => typeof card.value === 'number');
  const [firstCard] = deck.splice(startIndex, 1);
  return {
    hands: { p1, p2 },
    drawPile: deck,
    discardPile: [firstCard],
    currentColor: firstCard.color!,
    turn: 1,
    direction: 1,
    pendingDraw: 0,
    drawnCardId: null,
    winner: null,
    lastMove: null,
  };
}

function handFor(state: HareegState, player: PlayerNum): HareegCard[] {
  return player === 1 ? state.hands.p1 : state.hands.p2;
}

function canPlayCard(state: HareegState, card: HareegCard): boolean {
  if (state.pendingDraw > 0) {
    return card.value === 'draw2' || card.value === 'wildDraw4';
  }
  if (
    card.value === 'wildDraw4' &&
    handFor(state, state.turn).some((held) => held.color === state.currentColor)
  ) {
    return false;
  }
  const top = state.discardPile[state.discardPile.length - 1];
  return (
    card.value === 'wild' ||
    card.value === 'wildDraw4' ||
    card.color === state.currentColor ||
    card.value === top.value
  );
}

export function getValidHareegCards(state: HareegState): HareegCard[] {
  if (state.winner) return [];
  return handFor(state, state.turn).filter(
    (card) =>
      (state.drawnCardId === null || card.id === state.drawnCardId) &&
      canPlayCard(state, card),
  );
}

function drawFromPile(
  drawPile: HareegCard[],
  discardPile: HareegCard[],
  count: number,
): { cards: HareegCard[]; drawPile: HareegCard[]; discardPile: HareegCard[] } {
  let deck = [...drawPile];
  let discard = [...discardPile];
  const cards: HareegCard[] = [];
  for (let i = 0; i < count; i++) {
    if (deck.length === 0 && discard.length > 1) {
      const top = discard.pop()!;
      deck = shuffle(discard);
      discard = [top];
    }
    const card = deck.pop();
    if (!card) break;
    cards.push(card);
  }
  return { cards, drawPile: deck, discardPile: discard };
}

export function drawHareegCard(state: HareegState): HareegState {
  if (state.winner || state.drawnCardId !== null) return state;
  const drawCount = state.pendingDraw || 1;
  const drawn = drawFromPile(state.drawPile, state.discardPile, drawCount);
  const hands = { ...state.hands, [state.turn === 1 ? 'p1' : 'p2']: [
    ...handFor(state, state.turn),
    ...drawn.cards,
  ] };

  if (state.pendingDraw > 0 || drawn.cards.length === 0) {
    return {
      ...state,
      hands,
      drawPile: drawn.drawPile,
      discardPile: drawn.discardPile,
      turn: state.turn === 1 ? 2 : 1,
      pendingDraw: 0,
      drawnCardId: null,
    };
  }

  const card = drawn.cards[0];
  const nextState: HareegState = {
    ...state,
    hands,
    drawPile: drawn.drawPile,
    discardPile: drawn.discardPile,
    drawnCardId: canPlayCard(
      { ...state, hands, drawPile: drawn.drawPile, discardPile: drawn.discardPile },
      card,
    )
      ? card.id
      : null,
  };
  return nextState.drawnCardId === null
    ? { ...nextState, turn: state.turn === 1 ? 2 : 1 }
    : nextState;
}

export function passHareegTurn(state: HareegState): HareegState {
  if (state.winner || state.pendingDraw > 0) return state;
  return {
    ...state,
    turn: state.turn === 1 ? 2 : 1,
    drawnCardId: null,
  };
}

export function applyHareegMove(
  state: HareegState,
  cardId: number,
  chosenColor?: HareegColor,
): HareegState | null {
  const card = getValidHareegCards(state).find((candidate) => candidate.id === cardId);
  if (!card) return null;
  if ((card.value === 'wild' || card.value === 'wildDraw4') && !chosenColor) return null;

  const playerKey = state.turn === 1 ? 'p1' : 'p2';
  const hands = {
    ...state.hands,
    [playerKey]: state.hands[playerKey].filter((held) => held.id !== card.id),
  };
  const discardPile = [...state.discardPile, card];
  const winner = hands[playerKey].length === 0 ? state.turn : null;
  const opponent: PlayerNum = state.turn === 1 ? 2 : 1;

  if (winner) {
    return {
      ...state,
      hands,
      discardPile,
      currentColor: chosenColor ?? card.color ?? state.currentColor,
      pendingDraw: 0,
      drawnCardId: null,
      winner,
      lastMove: card,
    };
  }

  let direction = state.direction;
  let pendingDraw = 0;
  let turn = opponent;
  if (card.value === 'draw2' || card.value === 'wildDraw4') {
    pendingDraw = state.pendingDraw + (card.value === 'draw2' ? 2 : 4);
  } else if (card.value === 'skip') {
    turn = state.turn;
  } else if (card.value === 'reverse') {
    direction = direction === 1 ? -1 : 1;
    turn = state.turn;
  }

  return {
    ...state,
    hands,
    discardPile,
    currentColor: chosenColor ?? card.color ?? state.currentColor,
    turn,
    direction,
    pendingDraw,
    drawnCardId: null,
    winner: null,
    lastMove: card,
  };
}

export function getHareegBestMove(state: HareegState): { card: HareegCard; color: HareegColor } | null {
  const valid = getValidHareegCards(state);
  if (valid.length === 0) return null;
  const hand = handFor(state, state.turn);
  const colorCounts = new Map<HareegColor, number>();
  for (const card of hand) {
    if (card.color) colorCounts.set(card.color, (colorCounts.get(card.color) ?? 0) + 1);
  }
  const preferredColor = HAREEG_COLORS.reduce((best, color) =>
    (colorCounts.get(color) ?? 0) > (colorCounts.get(best) ?? 0) ? color : best,
  HAREEG_COLORS[0]);
  const card =
    valid.find((candidate) => candidate.value === 'wildDraw4') ??
    valid.find((candidate) => candidate.value === 'draw2') ??
    valid.find((candidate) => candidate.value === 'skip' || candidate.value === 'reverse') ??
    valid[0];
  return { card, color: card.color ?? preferredColor };
}
