import type { PlayerNum } from '../types/games';

// Positive counts = Player 1 (moves from 23 down to 0, bears off < 0)
// Negative counts = Player 2 (moves from 0 up to 23, bears off > 23)
export interface BackgammonMove {
  from: number | 'bar';
  to: number | 'off';
  die: number;
}

export interface BackgammonState {
  points: number[]; // length 24
  bar: { p1: number; p2: number };
  off: { p1: number; p2: number };
  turn: PlayerNum;
  dice: [number, number] | null;
  movesLeft: number[];
  winner: PlayerNum | null;
  lastMove: BackgammonMove | null;
  rolledThisTurn: boolean;
}

export function createBackgammonState(): BackgammonState {
  const points = Array<number>(24).fill(0);
  // Standard starting position
  // Player 1 (+): moves 23 -> 0
  points[23] = 2;
  points[12] = 5;
  points[7] = 3;
  points[5] = 5;
  // Player 2 (-): moves 0 -> 23
  points[0] = -2;
  points[11] = -5;
  points[16] = -3;
  points[18] = -5;

  return {
    points,
    bar: { p1: 0, p2: 0 },
    off: { p1: 0, p2: 0 },
    turn: 1,
    dice: null,
    movesLeft: [],
    winner: null,
    lastMove: null,
    rolledThisTurn: false,
  };
}

export function rollBackgammonDice(state: BackgammonState): BackgammonState {
  if (state.winner || state.rolledThisTurn) return state;
  const d1 = 1 + Math.floor(Math.random() * 6);
  const d2 = 1 + Math.floor(Math.random() * 6);
  const movesLeft = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
  const rolled: BackgammonState = {
    ...state,
    dice: [d1, d2],
    movesLeft,
    rolledThisTurn: true,
  };
  return rolled;
}

export function isPlayerAllInHome(points: number[], bar: { p1: number; p2: number }, player: PlayerNum): boolean {
  if (player === 1) {
    if (bar.p1 > 0) return false;
    for (let i = 6; i < 24; i++) {
      if (points[i] > 0) return false;
    }
    return true;
  } else {
    if (bar.p2 > 0) return false;
    for (let i = 0; i < 18; i++) {
      if (points[i] < 0) return false;
    }
    return true;
  }
}

function canLandOn(points: number[], idx: number, player: PlayerNum): boolean {
  if (idx < 0 || idx > 23) return false;
  const val = points[idx];
  return player === 1 ? val >= -1 : val <= 1;
}

export function getSingleDieMoves(state: BackgammonState, die: number): BackgammonMove[] {
  if (state.winner || !state.rolledThisTurn) return [];
  const p = state.turn;
  const barCount = p === 1 ? state.bar.p1 : state.bar.p2;
  const moves: BackgammonMove[] = [];

  if (barCount > 0) {
    const target = p === 1 ? 24 - die : die - 1;
    if (canLandOn(state.points, target, p)) {
      moves.push({ from: 'bar', to: target, die });
    }
    return moves;
  }

  const allHome = isPlayerAllInHome(state.points, state.bar, p);

  for (let i = 0; i < 24; i++) {
    const hasMine = p === 1 ? state.points[i] > 0 : state.points[i] < 0;
    if (!hasMine) continue;
    const target = p === 1 ? i - die : i + die;

    if (target >= 0 && target <= 23) {
      if (canLandOn(state.points, target, p)) {
        moves.push({ from: i, to: target, die });
      }
    } else if (allHome) {
      // Exact bear off
      if ((p === 1 && target === -1) || (p === 2 && target === 24)) {
        moves.push({ from: i, to: 'off', die });
      } else {
        // Over-bearing only if no checker on a higher point
        let hasHigher = false;
        if (p === 1) {
          for (let h = i + 1; h <= 5; h++) {
            if (state.points[h] > 0) {
              hasHigher = true;
              break;
            }
          }
        } else {
          for (let h = 18; h < i; h++) {
            if (state.points[h] < 0) {
              hasHigher = true;
              break;
            }
          }
        }
        if (!hasHigher) {
          moves.push({ from: i, to: 'off', die });
        }
      }
    }
  }
  return moves;
}

function applyBackgammonMoveRaw(
  state: BackgammonState,
  move: BackgammonMove,
): Pick<BackgammonState, 'points' | 'bar' | 'off'> {
  const points = [...state.points];
  const bar = { ...state.bar };
  const off = { ...state.off };
  const player = state.turn;

  if (move.from === 'bar') {
    if (player === 1) bar.p1 -= 1;
    else bar.p2 -= 1;
  } else {
    points[move.from] += player === 1 ? -1 : 1;
  }

  if (move.to === 'off') {
    if (player === 1) off.p1 += 1;
    else off.p2 += 1;
  } else {
    if (player === 1 && points[move.to] === -1) {
      points[move.to] = 0;
      bar.p2 += 1;
    } else if (player === 2 && points[move.to] === 1) {
      points[move.to] = 0;
      bar.p1 += 1;
    }
    points[move.to] += player === 1 ? 1 : -1;
  }

  return { points, bar, off };
}

export function getBackgammonValidMoves(state: BackgammonState): BackgammonMove[] {
  if (state.winner || !state.rolledThisTurn || state.movesLeft.length === 0) return [];
  const uniqueDice = Array.from(new Set(state.movesLeft));
  if (uniqueDice.length !== 2) {
    return uniqueDice.flatMap((die) => getSingleDieMoves(state, die));
  }

  const [firstDie, secondDie] = uniqueDice;
  const firstMoves = getSingleDieMoves(state, firstDie);
  const secondMoves = getSingleDieMoves(state, secondDie);
  const canUseBoth = (
    moves: BackgammonMove[],
    remainingDie: number,
  ): BackgammonMove[] =>
    moves.filter((move) => {
      const next = applyBackgammonMoveRaw(state, move);
      const nextState = {
        ...state,
        ...next,
        movesLeft: [remainingDie],
        rolledThisTurn: true,
      };
      return getSingleDieMoves(nextState, remainingDie).length > 0;
    });

  const movesUsingFirstThenSecond = canUseBoth(firstMoves, secondDie);
  const movesUsingSecondThenFirst = canUseBoth(secondMoves, firstDie);
  if (movesUsingFirstThenSecond.length || movesUsingSecondThenFirst.length) {
    return [...movesUsingFirstThenSecond, ...movesUsingSecondThenFirst];
  }

  // If only one die can be used, the higher die is compulsory when possible.
  const higherDie = Math.max(firstDie, secondDie);
  const higherMoves = higherDie === firstDie ? firstMoves : secondMoves;
  return higherMoves.length ? higherMoves : higherDie === firstDie ? secondMoves : firstMoves;
}

export function passBackgammonTurn(state: BackgammonState): BackgammonState {
  return {
    ...state,
    turn: state.turn === 1 ? 2 : 1,
    dice: null,
    movesLeft: [],
    rolledThisTurn: false,
  };
}

export function applyBackgammonMove(
  state: BackgammonState,
  move: BackgammonMove,
): BackgammonState | null {
  const valid = getBackgammonValidMoves(state);
  const ok = valid.some(
    (m) => m.from === move.from && m.to === move.to && m.die === move.die,
  );
  if (!ok) return null;

  const { points, bar, off } = applyBackgammonMoveRaw(state, move);
  const p = state.turn;

  // Remove used die
  const movesLeft = [...state.movesLeft];
  const idx = movesLeft.indexOf(move.die);
  if (idx >= 0) movesLeft.splice(idx, 1);

  const winner: PlayerNum | null = off.p1 >= 15 ? 1 : off.p2 >= 15 ? 2 : null;
  if (winner) {
    return {
      ...state,
      points,
      bar,
      off,
      movesLeft: [],
      winner,
      lastMove: move,
    };
  }

  const nextState: BackgammonState = {
    ...state,
    points,
    bar,
    off,
    movesLeft,
    lastMove: move,
  };

  // Switch turn if no dice left or no valid moves left
  if (movesLeft.length === 0 || getBackgammonValidMoves(nextState).length === 0) {
    return {
      ...nextState,
      turn: p === 1 ? 2 : 1,
      dice: null,
      movesLeft: [],
      rolledThisTurn: false,
    };
  }

  return nextState;
}

function evaluateBackgammon(state: BackgammonState, p: PlayerNum): number {
  let score = 0;
  const offMine = p === 1 ? state.off.p1 : state.off.p2;
  const offOpp = p === 1 ? state.off.p2 : state.off.p1;
  const barMine = p === 1 ? state.bar.p1 : state.bar.p2;
  const barOpp = p === 1 ? state.bar.p2 : state.bar.p1;

  score += offMine * 25 - offOpp * 25;
  score += barOpp * 35 - barMine * 35;

  for (let i = 0; i < 24; i++) {
    const val = state.points[i];
    if (p === 1 && val > 0) {
      score += (23 - i) * 0.45 * val; // progress
      if (val >= 2) score += 6; // safe anchor/point
      if (val === 1) score -= i > 5 ? 9 : 4; // blot risk
    } else if (p === 2 && val < 0) {
      const cnt = Math.abs(val);
      score += i * 0.45 * cnt;
      if (cnt >= 2) score += 6;
      if (cnt === 1) score -= i < 18 ? 9 : 4;
    }
  }
  return score;
}

export function getBackgammonBestMove(state: BackgammonState): BackgammonMove | null {
  const moves = getBackgammonValidMoves(state);
  if (moves.length === 0) return null;
  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const next = applyBackgammonMove(state, m);
    if (!next) continue;
    let score = evaluateBackgammon(next, state.turn);
    if (m.to === 'off') score += 40;
    if (next.winner === state.turn) score += 10000;
    score += Math.random() * 0.3;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
