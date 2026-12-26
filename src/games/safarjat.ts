import type { PlayerNum } from '../types/games';

export type SafarjatCell = 0 | 1 | 2;

export interface SafarjatMove {
  from: number; // 0..8
  to: number;   // 0..8
}

export interface SafarjatState {
  board: SafarjatCell[]; // length 9 (row*3 + col)
  turn: PlayerNum;
  winner: PlayerNum | 'draw' | null;
  winningLine: number[];
  lastMove: SafarjatMove | null;
  moves: number;
}

// Connected lines on the 3x3 board (orthogonal + diagonal)
const ADJ: number[][] = [
  [1, 3, 4],             // 0
  [0, 2, 4],             // 1
  [1, 4, 5],             // 2
  [0, 4, 6],             // 3
  [0, 1, 2, 3, 5, 6, 7, 8], // 4 (center)
  [2, 4, 8],             // 5
  [3, 4, 7],             // 6
  [4, 6, 8],             // 7
  [4, 5, 7],             // 8
];

const WIN_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createSafarjatState(): SafarjatState {
  // P2 starts at top row [0, 1, 2], P1 starts at bottom row [6, 7, 8]
  return {
    board: [2, 2, 2, 0, 0, 0, 1, 1, 1],
    turn: 1,
    winner: null,
    winningLine: [],
    lastMove: null,
    moves: 0,
  };
}

function findWinLine(board: SafarjatCell[], player: PlayerNum): number[] {
  for (const line of WIN_LINES) {
    // Classic Safarjat rule: cannot win on your own starting row!
    if (player === 1 && line[0] === 6 && line[1] === 7 && line[2] === 8) continue;
    if (player === 2 && line[0] === 0 && line[1] === 1 && line[2] === 2) continue;
    if (board[line[0]] === player && board[line[1]] === player && board[line[2]] === player) {
      return [...line];
    }
  }
  return [];
}

export function getSafarjatValidMoves(state: SafarjatState): SafarjatMove[] {
  if (state.winner) return [];
  const moves: SafarjatMove[] = [];
  for (let i = 0; i < 9; i++) {
    if (state.board[i] !== state.turn) continue;
    for (const n of ADJ[i]) {
      if (state.board[n] === 0) moves.push({ from: i, to: n });
    }
  }
  return moves;
}

export function applySafarjatMove(state: SafarjatState, move: SafarjatMove): SafarjatState | null {
  if (state.winner) return null;
  if (state.board[move.from] !== state.turn || state.board[move.to] !== 0) return null;
  if (!ADJ[move.from].includes(move.to)) return null;

  const board = [...state.board];
  board[move.from] = 0;
  board[move.to] = state.turn;

  const winLine = findWinLine(board, state.turn);
  const moves = state.moves + 1;
  const nextTurn: PlayerNum = state.turn === 1 ? 2 : 1;
  let winner: PlayerNum | 'draw' | null = null;
  if (winLine.length === 3) {
    winner = state.turn;
  } else if (moves >= 80) {
    winner = 'draw';
  } else {
    const nextTemp: SafarjatState = {
      board,
      turn: nextTurn,
      winner: null,
      winningLine: [],
      lastMove: move,
      moves,
    };
    if (getSafarjatValidMoves(nextTemp).length === 0) {
      winner = state.turn;
    }
  }

  return {
    board,
    turn: nextTurn,
    winner,
    winningLine: winLine,
    lastMove: move,
    moves,
  };
}

function evaluateSafarjat(state: SafarjatState, root: PlayerNum): number {
  const opp: PlayerNum = root === 1 ? 2 : 1;
  if (state.winner === root) return 10000;
  if (state.winner === opp) return -10000;
  if (state.winner === 'draw') return 0;

  let score = 0;
  if (state.board[4] === root) score += 6;
  else if (state.board[4] === opp) score -= 6;

  for (const line of WIN_LINES) {
    const isP1Start = line[0] === 6 && line[1] === 7 && line[2] === 8;
    const isP2Start = line[0] === 0 && line[1] === 1 && line[2] === 2;
    let rCount = 0;
    let oCount = 0;
    for (const idx of line) {
      if (state.board[idx] === root) rCount++;
      else if (state.board[idx] === opp) oCount++;
    }
    if (rCount === 2 && oCount === 0 && !(root === 1 && isP1Start) && !(root === 2 && isP2Start)) {
      score += 14;
    }
    if (oCount === 2 && rCount === 0 && !(opp === 1 && isP1Start) && !(opp === 2 && isP2Start)) {
      score -= 14;
    }
  }
  return score;
}

function minimax(
  state: SafarjatState,
  depth: number,
  alpha: number,
  beta: number,
  root: PlayerNum,
): number {
  if (depth === 0 || state.winner) return evaluateSafarjat(state, root);
  const moves = getSafarjatValidMoves(state);
  if (moves.length === 0) return evaluateSafarjat(state, root);

  const maximizing = state.turn === root;
  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const next = applySafarjatMove(state, m)!;
      best = Math.max(best, minimax(next, depth - 1, alpha, beta, root));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const next = applySafarjatMove(state, m)!;
      best = Math.min(best, minimax(next, depth - 1, alpha, beta, root));
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
    return best;
  }
}

export function getSafarjatBestMove(state: SafarjatState): SafarjatMove | null {
  const moves = getSafarjatValidMoves(state);
  if (moves.length === 0) return null;
  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const next = applySafarjatMove(state, m)!;
    const score = minimax(next, 3, -Infinity, Infinity, state.turn) + Math.random() * 0.4;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
