import type { PlayerNum } from '../types/games';

export type KalbCell = 0 | 1 | 2;

export interface KalbMove {
  from: [number, number];
  to: [number, number];
  captured?: [number, number];
}

export interface KalbTafarState {
  board: KalbCell[][]; // 5x5 grid
  turn: PlayerNum;
  chainFrom: [number, number] | null;
  winner: PlayerNum | 'draw' | null;
  lastMove: KalbMove | null;
  counts: { p1: number; p2: number };
  noCaptureTurns: number;
}

const ORTHO: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function countKalb(board: KalbCell[][]): { p1: number; p2: number } {
  let p1 = 0;
  let p2 = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (board[r][c] === 1) p1++;
      else if (board[r][c] === 2) p2++;
    }
  }
  return { p1, p2 };
}

export function createKalbTafarState(): KalbTafarState {
  // Classic 5x5 Sudanese setup: 12 stones each, center (2,2) empty!
  const board: KalbCell[][] = [
    [2, 2, 2, 2, 2],
    [2, 2, 2, 2, 2],
    [2, 2, 0, 1, 1],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
  ];
  return {
    board,
    turn: 1,
    chainFrom: null,
    winner: null,
    lastMove: null,
    counts: { p1: 12, p2: 12 },
    noCaptureTurns: 0,
  };
}

function getJumpsFrom(board: KalbCell[][], r: number, c: number, player: PlayerNum): KalbMove[] {
  if (board[r][c] !== player) return [];
  const opp: PlayerNum = player === 1 ? 2 : 1;
  const moves: KalbMove[] = [];
  for (const [dr, dc] of ORTHO) {
    const mr = r + dr;
    const mc = c + dc;
    const tr = r + dr * 2;
    const tc = c + dc * 2;
    if (tr < 0 || tr >= 5 || tc < 0 || tc >= 5) continue;
    if (board[mr][mc] === opp && board[tr][tc] === 0) {
      moves.push({ from: [r, c], to: [tr, tc], captured: [mr, mc] });
    }
  }
  return moves;
}

export function getKalbValidMoves(state: KalbTafarState): KalbMove[] {
  if (state.winner) return [];

  // Strict multi-jump continuation with same piece only
  if (state.chainFrom) {
    return getJumpsFrom(state.board, state.chainFrom[0], state.chainFrom[1], state.turn);
  }

  const jumps: KalbMove[] = [];
  const steps: KalbMove[] = [];

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (state.board[r][c] !== state.turn) continue;
      jumps.push(...getJumpsFrom(state.board, r, c, state.turn));
      for (const [dr, dc] of ORTHO) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5 && state.board[nr][nc] === 0) {
          steps.push({ from: [r, c], to: [nr, nc] });
        }
      }
    }
  }

  return jumps.length > 0 ? jumps : steps;
}

export function applyKalbMove(state: KalbTafarState, move: KalbMove): KalbTafarState | null {
  if (state.winner) return null;
  const valid = getKalbValidMoves(state);
  const found = valid.find(
    (m) =>
      m.from[0] === move.from[0] &&
      m.from[1] === move.from[1] &&
      m.to[0] === move.to[0] &&
      m.to[1] === move.to[1],
  );
  if (!found) return null;

  const board = state.board.map((row) => [...row]);
  const [fr, fc] = found.from;
  const [tr, tc] = found.to;
  board[fr][fc] = 0;
  board[tr][tc] = state.turn;

  if (found.captured) {
    board[found.captured[0]][found.captured[1]] = 0;
  }

  const counts = countKalb(board);
  const opp: PlayerNum = state.turn === 1 ? 2 : 1;

  if (counts.p1 === 0) {
    return { ...state, board, counts, chainFrom: null, winner: 2, lastMove: found };
  }
  if (counts.p2 === 0) {
    return { ...state, board, counts, chainFrom: null, winner: 1, lastMove: found };
  }

  // After capturing, check strictly for another jump with THIS SAME piece
  if (found.captured) {
    const moreJumps = getJumpsFrom(board, tr, tc, state.turn);
    if (moreJumps.length > 0) {
      return {
        ...state,
        board,
        counts,
        chainFrom: [tr, tc],
        noCaptureTurns: 0,
        lastMove: found,
      };
    }
  }

  const noCaptureTurns = found.captured ? 0 : state.noCaptureTurns + 1;
  const next: KalbTafarState = {
    board,
    turn: opp,
    chainFrom: null,
    winner: null,
    lastMove: found,
    counts,
    noCaptureTurns,
  };

  if (noCaptureTurns >= 40) {
    next.winner = counts.p1 > counts.p2 ? 1 : counts.p2 > counts.p1 ? 2 : 'draw';
  } else if (getKalbValidMoves(next).length === 0) {
    next.winner = state.turn;
  }
  return next;
}

function evaluateKalb(state: KalbTafarState, root: PlayerNum): number {
  const opp: PlayerNum = root === 1 ? 2 : 1;
  if (state.winner === root) return 10000;
  if (state.winner === opp) return -10000;
  if (state.winner === 'draw') return 0;

  const my = root === 1 ? state.counts.p1 : state.counts.p2;
  const theirs = root === 1 ? state.counts.p2 : state.counts.p1;
  return (my - theirs) * 25;
}

function kalbMinimax(
  state: KalbTafarState,
  depth: number,
  alpha: number,
  beta: number,
  root: PlayerNum,
): number {
  if (depth === 0 || state.winner) return evaluateKalb(state, root);
  const moves = getKalbValidMoves(state);
  if (moves.length === 0) return evaluateKalb(state, root);

  const maximizing = state.turn === root;
  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const next = applyKalbMove(state, m)!;
      const d = next.chainFrom ? depth : depth - 1;
      best = Math.max(best, kalbMinimax(next, d, alpha, beta, root));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const next = applyKalbMove(state, m)!;
      const d = next.chainFrom ? depth : depth - 1;
      best = Math.min(best, kalbMinimax(next, d, alpha, beta, root));
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
    return best;
  }
}

export function getKalbBestMove(state: KalbTafarState): KalbMove | null {
  const moves = getKalbValidMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const next = applyKalbMove(state, m)!;
    const score =
      kalbMinimax(next, next.chainFrom ? 3 : 2, -Infinity, Infinity, state.turn) +
      Math.random() * 0.4;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
