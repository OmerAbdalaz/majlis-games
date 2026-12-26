import type { PlayerNum } from '../types/games';

export type MorrisCell = 0 | 1 | 2;

export interface MorrisMove {
  type: 'place' | 'move' | 'remove';
  to?: number;
  from?: number;
  remove?: number;
}

export interface MorrisState {
  board: MorrisCell[]; // 24 nodes
  turn: PlayerNum;
  toPlace: { p1: number; p2: number };
  mustRemove: boolean;
  winner: PlayerNum | 'draw' | null;
  lastMove: { from?: number; to?: number; removed?: number } | null;
  counts: { p1: number; p2: number };
  noCaptureTurns: number;
}

// 24 nodes coordinates in [0..6] x [0..6] grid
export const MORRIS_NODES: [number, number][] = [
  // Outer square (0-7)
  [0, 0], [3, 0], [6, 0],
  [6, 3],
  [6, 6], [3, 6], [0, 6],
  [0, 3],
  // Middle square (8-15)
  [1, 1], [3, 1], [5, 1],
  [5, 3],
  [5, 5], [3, 5], [1, 5],
  [1, 3],
  // Inner square (16-23)
  [2, 2], [3, 2], [4, 2],
  [4, 3],
  [4, 4], [3, 4], [2, 4],
  [2, 3],
];

export const MORRIS_EDGES: [number, number][] = [
  // Outer
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0],
  // Middle
  [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 8],
  // Inner
  [16, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 16],
  // Spokes
  [1, 9], [9, 17],
  [3, 11], [11, 19],
  [5, 13], [13, 21],
  [7, 15], [15, 23],
];

export const MORRIS_MILLS: [number, number, number][] = [
  // Outer
  [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0],
  // Middle
  [8, 9, 10], [10, 11, 12], [12, 13, 14], [14, 15, 8],
  // Inner
  [16, 17, 18], [18, 19, 20], [20, 21, 22], [22, 23, 16],
  // Spokes
  [1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23],
];

const ADJ: number[][] = Array.from({ length: 24 }, () => []);
for (const [a, b] of MORRIS_EDGES) {
  ADJ[a].push(b);
  ADJ[b].push(a);
}

function countPieces(board: MorrisCell[]): { p1: number; p2: number } {
  let p1 = 0;
  let p2 = 0;
  for (const v of board) {
    if (v === 1) p1++;
    else if (v === 2) p2++;
  }
  return { p1, p2 };
}

export function isInMill(board: MorrisCell[], idx: number, player: PlayerNum): boolean {
  return MORRIS_MILLS.some(
    (mill) => mill.includes(idx) && mill.every((n) => board[n] === player),
  );
}

export function createMorrisState(): MorrisState {
  return {
    board: Array<MorrisCell>(24).fill(0),
    turn: 1,
    toPlace: { p1: 9, p2: 9 },
    mustRemove: false,
    winner: null,
    lastMove: null,
    counts: { p1: 0, p2: 0 },
    noCaptureTurns: 0,
  };
}

export function getMorrisRemovableNodes(board: MorrisCell[], opponent: PlayerNum): number[] {
  const nonMill: number[] = [];
  const allOpp: number[] = [];
  for (let i = 0; i < 24; i++) {
    if (board[i] === opponent) {
      allOpp.push(i);
      if (!isInMill(board, i, opponent)) nonMill.push(i);
    }
  }
  return nonMill.length > 0 ? nonMill : allOpp;
}

export function getMorrisPhase(state: MorrisState, player: PlayerNum): 'place' | 'move' | 'fly' {
  const left = player === 1 ? state.toPlace.p1 : state.toPlace.p2;
  if (left > 0) return 'place';
  const count = player === 1 ? state.counts.p1 : state.counts.p2;
  return count <= 3 ? 'fly' : 'move';
}

export function getMorrisValidMoves(state: MorrisState): MorrisMove[] {
  if (state.winner) return [];
  const opp: PlayerNum = state.turn === 1 ? 2 : 1;

  if (state.mustRemove) {
    return getMorrisRemovableNodes(state.board, opp).map((remove) => ({ type: 'remove', remove }));
  }

  const phase = getMorrisPhase(state, state.turn);
  const moves: MorrisMove[] = [];

  if (phase === 'place') {
    for (let i = 0; i < 24; i++) {
      if (state.board[i] === 0) moves.push({ type: 'place', to: i });
    }
    return moves;
  }

  for (let i = 0; i < 24; i++) {
    if (state.board[i] !== state.turn) continue;
    const targets =
      phase === 'fly'
        ? state.board.map((v, idx) => (v === 0 ? idx : -1)).filter((x) => x >= 0)
        : ADJ[i].filter((n) => state.board[n] === 0);
    for (const to of targets) {
      moves.push({ type: 'move', from: i, to });
    }
  }
  return moves;
}

function finalizeTurn(state: MorrisState, nextTurn: PlayerNum): MorrisState {
  const oppCount = nextTurn === 1 ? state.counts.p1 : state.counts.p2;
  const oppToPlace = nextTurn === 1 ? state.toPlace.p1 : state.toPlace.p2;

  if (oppToPlace === 0 && oppCount < 3) {
    return { ...state, turn: nextTurn, winner: nextTurn === 1 ? 2 : 1 };
  }
  if (state.noCaptureTurns >= 50) {
    return { ...state, turn: nextTurn, winner: 'draw' };
  }
  const probe: MorrisState = { ...state, turn: nextTurn, mustRemove: false };
  if (getMorrisValidMoves(probe).length === 0) {
    return { ...state, turn: nextTurn, winner: nextTurn === 1 ? 2 : 1 };
  }
  return { ...state, turn: nextTurn };
}

export function applyMorrisMove(state: MorrisState, move: MorrisMove): MorrisState | null {
  if (state.winner) return null;
  const board = [...state.board];
  const opp: PlayerNum = state.turn === 1 ? 2 : 1;

  if (state.mustRemove) {
    if (move.type !== 'remove' || move.remove === undefined) return null;
    const removable = getMorrisRemovableNodes(board, opp);
    if (!removable.includes(move.remove)) return null;
    board[move.remove] = 0;
    const counts = countPieces(board);
    return finalizeTurn(
      {
        ...state,
        board,
        counts,
        mustRemove: false,
        noCaptureTurns: 0,
        lastMove: { ...(state.lastMove ?? {}), removed: move.remove },
      },
      opp,
    );
  }

  const phase = getMorrisPhase(state, state.turn);

  if (move.type === 'place') {
    if (phase !== 'place' || move.to === undefined || board[move.to] !== 0) return null;
    board[move.to] = state.turn;
    const toPlace = {
      p1: state.turn === 1 ? state.toPlace.p1 - 1 : state.toPlace.p1,
      p2: state.turn === 2 ? state.toPlace.p2 - 1 : state.toPlace.p2,
    };
    const counts = countPieces(board);
    const formedMill = isInMill(board, move.to, state.turn);

    if (formedMill) {
      return {
        ...state,
        board,
        toPlace,
        counts,
        mustRemove: true,
        lastMove: { to: move.to },
      };
    }

    return finalizeTurn(
      {
        ...state,
        board,
        toPlace,
        counts,
        mustRemove: false,
        noCaptureTurns: state.noCaptureTurns + 1,
        lastMove: { to: move.to },
      },
      opp,
    );
  }

  if (move.type === 'move' && move.from !== undefined && move.to !== undefined) {
    if (phase === 'place') return null;
    if (board[move.from] !== state.turn || board[move.to] !== 0) return null;
    if (phase === 'move' && !ADJ[move.from].includes(move.to)) return null;

    board[move.from] = 0;
    board[move.to] = state.turn;
    const counts = countPieces(board);
    const formedMill = isInMill(board, move.to, state.turn);

    if (formedMill) {
      return {
        ...state,
        board,
        counts,
        mustRemove: true,
        lastMove: { from: move.from, to: move.to },
      };
    }

    return finalizeTurn(
      {
        ...state,
        board,
        counts,
        mustRemove: false,
        noCaptureTurns: state.noCaptureTurns + 1,
        lastMove: { from: move.from, to: move.to },
      },
      opp,
    );
  }

  return null;
}

function scoreMorrisNodePotential(board: MorrisCell[], idx: number, player: PlayerNum): number {
  const opp: PlayerNum = player === 1 ? 2 : 1;
  let score = ADJ[idx].length * 1.5;
  for (const mill of MORRIS_MILLS) {
    if (!mill.includes(idx)) continue;
    let mine = 0;
    let theirs = 0;
    for (const n of mill) {
      if (board[n] === player) mine++;
      else if (board[n] === opp) theirs++;
    }
    if (mine === 2 && theirs === 0) score += 25;
    if (theirs === 2 && mine === 0) score += 18; // block enemy mill
    if (mine === 1 && theirs === 0) score += 4;
  }
  return score;
}

export function getMorrisBestMove(state: MorrisState): MorrisMove | null {
  const moves = getMorrisValidMoves(state);
  if (moves.length === 0) return null;
  const opp: PlayerNum = state.turn === 1 ? 2 : 1;

  if (state.mustRemove) {
    let best = moves[0];
    let bestScore = -Infinity;
    for (const m of moves) {
      const s = scoreMorrisNodePotential(state.board, m.remove!, opp) + Math.random() * 0.5;
      if (s > bestScore) {
        bestScore = s;
        best = m;
      }
    }
    return best;
  }

  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const next = applyMorrisMove(state, m);
    if (!next) continue;
    let score = 0;
    if (next.mustRemove) score += 80;
    if (next.winner === state.turn) score += 10000;
    if (m.to !== undefined) {
      score += scoreMorrisNodePotential(state.board, m.to, state.turn);
    }
    score += Math.random() * 0.6;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
