import type { PlayerNum } from '../types/games';

export type RevCell = 0 | 1 | 2;

export interface ReversiState {
  board: RevCell[][];
  turn: PlayerNum;
  winner: PlayerNum | 'draw' | null;
  lastMove: [number, number] | null;
  flipped: [number, number][];
  counts: { p1: number; p2: number };
  passed: boolean;
}

const DIRS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

const WEIGHTS = [
  [120, -20, 20,  5,  5, 20, -20, 120],
  [-20, -40, -5, -5, -5, -5, -40, -20],
  [ 20,  -5, 15,  3,  3, 15,  -5,  20],
  [  5,  -5,  3,  3,  3,  3,  -5,   5],
  [  5,  -5,  3,  3,  3,  3,  -5,   5],
  [ 20,  -5, 15,  3,  3, 15,  -5,  20],
  [-20, -40, -5, -5, -5, -5, -40, -20],
  [120, -20, 20,  5,  5, 20, -20, 120],
];

export function countDiscs(board: RevCell[][]): { p1: number; p2: number } {
  let p1 = 0;
  let p2 = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === 1) p1++;
      else if (board[r][c] === 2) p2++;
    }
  }
  return { p1, p2 };
}

export function createReversiState(): ReversiState {
  const board: RevCell[][] = Array.from({ length: 8 }, () => Array<RevCell>(8).fill(0));
  board[3][3] = 2;
  board[3][4] = 1;
  board[4][3] = 1;
  board[4][4] = 2;
  return {
    board,
    turn: 1,
    winner: null,
    lastMove: null,
    flipped: [],
    counts: { p1: 2, p2: 2 },
    passed: false,
  };
}

export function getFlips(board: RevCell[][], r: number, c: number, player: PlayerNum): [number, number][] {
  if (r < 0 || r >= 8 || c < 0 || c >= 8 || board[r][c] !== 0) return [];
  const opp: PlayerNum = player === 1 ? 2 : 1;
  const allFlips: [number, number][] = [];

  for (const [dr, dc] of DIRS) {
    const line: [number, number][] = [];
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === opp) {
      line.push([nr, nc]);
      nr += dr;
      nc += dc;
    }
    if (line.length > 0 && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === player) {
      allFlips.push(...line);
    }
  }
  return allFlips;
}

export function getReversiValidMoves(board: RevCell[][], player: PlayerNum): [number, number][] {
  const moves: [number, number][] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (getFlips(board, r, c, player).length > 0) moves.push([r, c]);
    }
  }
  return moves;
}

export function applyReversiMove(state: ReversiState, r: number, c: number): ReversiState | null {
  if (state.winner) return null;
  const flips = getFlips(state.board, r, c, state.turn);
  if (flips.length === 0) return null;

  const board = state.board.map((row) => [...row]);
  board[r][c] = state.turn;
  for (const [fr, fc] of flips) board[fr][fc] = state.turn;

  const counts = countDiscs(board);
  const nextPlayer: PlayerNum = state.turn === 1 ? 2 : 1;
  const nextMoves = getReversiValidMoves(board, nextPlayer);
  const sameMoves = getReversiValidMoves(board, state.turn);

  let turn = nextPlayer;
  let passed = false;
  let winner: PlayerNum | 'draw' | null = null;

  if (nextMoves.length === 0) {
    if (sameMoves.length === 0) {
      winner = counts.p1 > counts.p2 ? 1 : counts.p2 > counts.p1 ? 2 : 'draw';
    } else {
      turn = state.turn;
      passed = true;
    }
  }

  return {
    board,
    turn,
    winner,
    lastMove: [r, c],
    flipped: flips,
    counts,
    passed,
  };
}

function evaluateReversi(state: ReversiState, root: PlayerNum): number {
  const opp: PlayerNum = root === 1 ? 2 : 1;
  if (state.winner === root) return 100000;
  if (state.winner === opp) return -100000;
  if (state.winner === 'draw') return 0;

  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (state.board[r][c] === root) score += WEIGHTS[r][c];
      else if (state.board[r][c] === opp) score -= WEIGHTS[r][c];
    }
  }
  const myMob = getReversiValidMoves(state.board, root).length;
  const oppMob = getReversiValidMoves(state.board, opp).length;
  score += (myMob - oppMob) * 6;
  return score;
}

function revMinimax(
  state: ReversiState,
  depth: number,
  alpha: number,
  beta: number,
  root: PlayerNum,
): number {
  if (depth === 0 || state.winner) return evaluateReversi(state, root);
  const moves = getReversiValidMoves(state.board, state.turn);
  if (moves.length === 0) return evaluateReversi(state, root);

  const maximizing = state.turn === root;
  if (maximizing) {
    let best = -Infinity;
    for (const [r, c] of moves) {
      const next = applyReversiMove(state, r, c)!;
      best = Math.max(best, revMinimax(next, depth - 1, alpha, beta, root));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const [r, c] of moves) {
      const next = applyReversiMove(state, r, c)!;
      best = Math.min(best, revMinimax(next, depth - 1, alpha, beta, root));
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
    return best;
  }
}

export function getReversiBestMove(state: ReversiState): [number, number] | null {
  const moves = getReversiValidMoves(state.board, state.turn);
  if (moves.length === 0) return null;
  let bestMove = moves[0];
  let bestScore = -Infinity;
  for (const [r, c] of moves) {
    const next = applyReversiMove(state, r, c)!;
    const score = revMinimax(next, 2, -Infinity, Infinity, state.turn);
    if (score > bestScore) {
      bestScore = score;
      bestMove = [r, c];
    }
  }
  return bestMove;
}
