import type { PlayerNum } from '../types/games';

export type CheckerPiece = 0 | 1 | 2 | 3 | 4; // 1=p1, 2=p2, 3=p1 king, 4=p2 king

export interface CheckersMove {
  from: [number, number];
  to: [number, number];
  captured?: [number, number];
}

export interface CheckersState {
  board: CheckerPiece[][];
  turn: PlayerNum;
  chainFrom: [number, number] | null;
  winner: PlayerNum | 'draw' | null;
  lastMove: CheckersMove | null;
  counts: { p1: number; p2: number };
  noCaptureTurns: number;
}

export function getCheckerOwner(cell: CheckerPiece): PlayerNum | 0 {
  if (cell === 1 || cell === 3) return 1;
  if (cell === 2 || cell === 4) return 2;
  return 0;
}

export function isCheckerKing(cell: CheckerPiece): boolean {
  return cell === 3 || cell === 4;
}

function countCheckers(board: CheckerPiece[][]): { p1: number; p2: number } {
  let p1 = 0;
  let p2 = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const o = getCheckerOwner(board[r][c]);
      if (o === 1) p1++;
      else if (o === 2) p2++;
    }
  }
  return { p1, p2 };
}

export function createCheckersState(): CheckersState {
  const board: CheckerPiece[][] = Array.from({ length: 8 }, () => Array<CheckerPiece>(8).fill(0));
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = 2; // P2 at top
    }
  }
  for (let r = 5; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 1) board[r][c] = 1; // P1 at bottom
    }
  }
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

function getPieceDirs(piece: CheckerPiece): number[] {
  if (piece === 1) return [-1];
  if (piece === 2) return [1];
  return [-1, 1];
}

function getJumpsFrom(board: CheckerPiece[][], r: number, c: number): CheckersMove[] {
  const piece = board[r][c];
  const owner = getCheckerOwner(piece);
  if (!owner) return [];
  const opp: PlayerNum = owner === 1 ? 2 : 1;
  const moves: CheckersMove[] = [];

  for (const dr of getPieceDirs(piece)) {
    for (const dc of [-1, 1]) {
      const mr = r + dr;
      const mc = c + dc;
      const tr = r + dr * 2;
      const tc = c + dc * 2;
      if (tr < 0 || tr >= 8 || tc < 0 || tc >= 8) continue;
      if (getCheckerOwner(board[mr][mc]) === opp && board[tr][tc] === 0) {
        moves.push({ from: [r, c], to: [tr, tc], captured: [mr, mc] });
      }
    }
  }
  return moves;
}

export function getCheckersValidMoves(state: CheckersState): CheckersMove[] {
  if (state.winner) return [];
  if (state.chainFrom) {
    return getJumpsFrom(state.board, state.chainFrom[0], state.chainFrom[1]);
  }

  const jumps: CheckersMove[] = [];
  const regulars: CheckersMove[] = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = state.board[r][c];
      if (getCheckerOwner(piece) !== state.turn) continue;
      jumps.push(...getJumpsFrom(state.board, r, c));
      for (const dr of getPieceDirs(piece)) {
        for (const dc of [-1, 1]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          if (state.board[nr][nc] === 0) {
            regulars.push({ from: [r, c], to: [nr, nc] });
          }
        }
      }
    }
  }

  return jumps.length > 0 ? jumps : regulars;
}

export function applyCheckersMove(state: CheckersState, move: CheckersMove): CheckersState | null {
  if (state.winner) return null;
  const valid = getCheckersValidMoves(state);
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
  let piece = board[fr][fc];
  board[fr][fc] = 0;

  let promoted = false;
  if (piece === 1 && tr === 0) {
    piece = 3;
    promoted = true;
  } else if (piece === 2 && tr === 7) {
    piece = 4;
    promoted = true;
  }
  board[tr][tc] = piece;

  if (found.captured) {
    board[found.captured[0]][found.captured[1]] = 0;
  }

  const counts = countCheckers(board);
  const opp: PlayerNum = state.turn === 1 ? 2 : 1;

  if (counts.p1 === 0) {
    return { ...state, board, counts, chainFrom: null, winner: 2, lastMove: found };
  }
  if (counts.p2 === 0) {
    return { ...state, board, counts, chainFrom: null, winner: 1, lastMove: found };
  }

  // Multi-jump chain unless just promoted
  if (found.captured && !promoted) {
    const moreJumps = getJumpsFrom(board, tr, tc);
    if (moreJumps.length > 0) {
      return {
        ...state,
        board,
        counts,
        chainFrom: [tr, tc],
        lastMove: found,
        noCaptureTurns: 0,
      };
    }
  }

  const noCaptureTurns = found.captured ? 0 : state.noCaptureTurns + 1;
  const nextState: CheckersState = {
    board,
    turn: opp,
    chainFrom: null,
    winner: null,
    lastMove: found,
    counts,
    noCaptureTurns,
  };

  if (noCaptureTurns >= 50) {
    nextState.winner = 'draw';
  } else if (getCheckersValidMoves(nextState).length === 0) {
    nextState.winner = state.turn;
  }
  return nextState;
}

function evaluateCheckers(state: CheckersState, root: PlayerNum): number {
  const opp: PlayerNum = root === 1 ? 2 : 1;
  if (state.winner === root) return 10000;
  if (state.winner === opp) return -10000;
  if (state.winner === 'draw') return 0;

  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = state.board[r][c];
      if (cell === 0) continue;
      const owner = getCheckerOwner(cell);
      const val = isCheckerKing(cell)
        ? 5.2
        : 3 + (owner === 1 ? (7 - r) * 0.14 : r * 0.14) + (c > 1 && c < 6 ? 0.15 : 0);
      score += owner === root ? val : -val;
    }
  }
  return score;
}

function checkersMinimax(
  state: CheckersState,
  depth: number,
  alpha: number,
  beta: number,
  root: PlayerNum,
): number {
  if (depth === 0 || state.winner) return evaluateCheckers(state, root);
  const moves = getCheckersValidMoves(state);
  if (moves.length === 0) return evaluateCheckers(state, root);

  const maximizing = state.turn === root;
  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const next = applyCheckersMove(state, m)!;
      const d = next.chainFrom ? depth : depth - 1;
      best = Math.max(best, checkersMinimax(next, d, alpha, beta, root));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const next = applyCheckersMove(state, m)!;
      const d = next.chainFrom ? depth : depth - 1;
      best = Math.min(best, checkersMinimax(next, d, alpha, beta, root));
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
    return best;
  }
}

export function getCheckersBestMove(state: CheckersState): CheckersMove | null {
  const moves = getCheckersValidMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const next = applyCheckersMove(state, m)!;
    const score =
      checkersMinimax(next, next.chainFrom ? 3 : 2, -Infinity, Infinity, state.turn) +
      Math.random() * 0.05;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
