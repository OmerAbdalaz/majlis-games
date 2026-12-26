import type { PlayerNum } from '../types/games';

export type SeegaCell = 0 | 1 | 2;

export interface SeegaMove {
  type: 'place' | 'move';
  to: [number, number];
  from?: [number, number];
}

export interface SeegaState {
  board: SeegaCell[][];
  phase: 'place' | 'move';
  turn: PlayerNum;
  placedThisTurn: number;
  p1ToPlace: number;
  p2ToPlace: number;
  chainFrom: [number, number] | null;
  winner: PlayerNum | 'draw' | null;
  lastMove: { from?: [number, number]; to: [number, number]; captured: [number, number][] } | null;
  counts: { p1: number; p2: number };
  noCaptureTurns: number;
}

const ORTHO: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function countStones(board: SeegaCell[][]): { p1: number; p2: number } {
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

export function createSeegaState(): SeegaState {
  return {
    board: Array.from({ length: 5 }, () => Array<SeegaCell>(5).fill(0)),
    phase: 'place',
    turn: 1,
    placedThisTurn: 0,
    p1ToPlace: 12,
    p2ToPlace: 12,
    chainFrom: null,
    winner: null,
    lastMove: null,
    counts: { p1: 0, p2: 0 },
    noCaptureTurns: 0,
  };
}

function getCapturesFromLanding(
  board: SeegaCell[][],
  r: number,
  c: number,
  player: PlayerNum,
): [number, number][] {
  const opp: PlayerNum = player === 1 ? 2 : 1;
  const captured: [number, number][] = [];
  for (const [dr, dc] of ORTHO) {
    const ar = r + dr;
    const ac = c + dc;
    const br = r + dr * 2;
    const bc = c + dc * 2;
    if (ar < 0 || ar >= 5 || ac < 0 || ac >= 5) continue;
    if (br < 0 || br >= 5 || bc < 0 || bc >= 5) continue;
    if (ar === 2 && ac === 2) continue; // Center square is safe sanctuary
    if (board[ar][ac] === opp && board[br][bc] === player) {
      captured.push([ar, ac]);
    }
  }
  return captured;
}

/**
 * Returns ONLY capturing moves available from (r, c) for the given player.
 * Used strictly after a capture to determine whether the turn continues with the SAME piece.
 */
export function getSeegaChainCaptureMoves(
  board: SeegaCell[][],
  r: number,
  c: number,
  player: PlayerNum,
): SeegaMove[] {
  if (board[r][c] !== player) return [];
  const moves: SeegaMove[] = [];
  for (const [dr, dc] of ORTHO) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5 || board[nr][nc] !== 0) continue;
    const sim = board.map((row) => [...row]);
    sim[r][c] = 0;
    sim[nr][nc] = player;
    if (getCapturesFromLanding(sim, nr, nc, player).length > 0) {
      moves.push({ type: 'move', from: [r, c], to: [nr, nc] });
    }
  }
  return moves;
}

export function getSeegaValidMoves(state: SeegaState): SeegaMove[] {
  if (state.winner) return [];
  const moves: SeegaMove[] = [];

  if (state.phase === 'place') {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 2 && c === 2) continue; // Center stays empty during placement
        if (state.board[r][c] === 0) moves.push({ type: 'place', to: [r, c] });
      }
    }
    return moves;
  }

  // STRICT RULE: After capturing, ONLY another capturing move with the SAME piece is permitted.
  if (state.chainFrom) {
    return getSeegaChainCaptureMoves(
      state.board,
      state.chainFrom[0],
      state.chainFrom[1],
      state.turn,
    );
  }

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (state.board[r][c] !== state.turn) continue;
      for (const [dr, dc] of ORTHO) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5 && state.board[nr][nc] === 0) {
          moves.push({ type: 'move', from: [r, c], to: [nr, nc] });
        }
      }
    }
  }
  return moves;
}

export function canEndSeegaChain(state: SeegaState): boolean {
  return state.phase === 'move' && state.chainFrom !== null && !state.winner;
}

export function endSeegaChain(state: SeegaState): SeegaState {
  if (!state.chainFrom) return state;
  const nextTurn: PlayerNum = state.turn === 1 ? 2 : 1;
  return {
    ...state,
    turn: nextTurn,
    chainFrom: null,
  };
}

export function applySeegaMove(state: SeegaState, move: SeegaMove): SeegaState | null {
  if (state.winner) return null;
  const board = state.board.map((row) => [...row]);

  if (state.phase === 'place') {
    if (move.type !== 'place') return null;
    const [r, c] = move.to;
    if (r === 2 && c === 2) return null;
    if (board[r][c] !== 0) return null;

    board[r][c] = state.turn;
    const p1ToPlace = state.turn === 1 ? state.p1ToPlace - 1 : state.p1ToPlace;
    const p2ToPlace = state.turn === 2 ? state.p2ToPlace - 1 : state.p2ToPlace;
    const placedThisTurn = state.placedThisTurn + 1;
    const counts = countStones(board);

    if (p1ToPlace === 0 && p2ToPlace === 0) {
      const baseMoveState: SeegaState = {
        board,
        phase: 'move',
        turn: 2,
        placedThisTurn: 0,
        p1ToPlace: 0,
        p2ToPlace: 0,
        chainFrom: null,
        winner: null,
        lastMove: { to: [r, c], captured: [] },
        counts,
        noCaptureTurns: 0,
      };
      if (getSeegaValidMoves(baseMoveState).length > 0) {
        return baseMoveState;
      }
      const p1Start: SeegaState = { ...baseMoveState, turn: 1 };
      if (getSeegaValidMoves(p1Start).length > 0) {
        return p1Start;
      }
      return {
        ...baseMoveState,
        winner: counts.p1 > counts.p2 ? 1 : counts.p2 > counts.p1 ? 2 : 'draw',
      };
    }

    const switchTurn = placedThisTurn >= 2;
    return {
      board,
      phase: 'place',
      turn: switchTurn ? (state.turn === 1 ? 2 : 1) : state.turn,
      placedThisTurn: switchTurn ? 0 : placedThisTurn,
      p1ToPlace,
      p2ToPlace,
      chainFrom: null,
      winner: null,
      lastMove: { to: [r, c], captured: [] },
      counts,
      noCaptureTurns: 0,
    };
  }

  // Movement phase
  if (move.type !== 'move' || !move.from) return null;
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  if (board[fr][fc] !== state.turn || board[tr][tc] !== 0) return null;
  if (Math.abs(fr - tr) + Math.abs(fc - tc) !== 1) return null;

  // Enforce strict chain rule: must be the same piece AND must capture
  if (state.chainFrom) {
    if (state.chainFrom[0] !== fr || state.chainFrom[1] !== fc) return null;
    const sim = board.map((row) => [...row]);
    sim[fr][fc] = 0;
    sim[tr][tc] = state.turn;
    if (getCapturesFromLanding(sim, tr, tc, state.turn).length === 0) {
      return null; // Reject normal non-capture move during chain
    }
  }

  board[fr][fc] = 0;
  board[tr][tc] = state.turn;

  const captured = getCapturesFromLanding(board, tr, tc, state.turn).filter(
    ([cr, cc]) => !(cr === 2 && cc === 2),
  );
  for (const [cr, cc] of captured) {
    board[cr][cc] = 0;
  }

  const counts = countStones(board);
  const opp: PlayerNum = state.turn === 1 ? 2 : 1;

  // Immediate end-of-game: 0 stones OR 1 stone left against 2+ opponent stones (cannot capture alone)
  if (counts.p1 === 0 || (counts.p1 === 1 && counts.p2 >= 2)) {
    return {
      ...state,
      board,
      counts,
      winner: 2,
      chainFrom: null,
      lastMove: { from: [fr, fc], to: [tr, tc], captured },
    };
  }
  if (counts.p2 === 0 || (counts.p2 === 1 && counts.p1 >= 2)) {
    return {
      ...state,
      board,
      counts,
      winner: 1,
      chainFrom: null,
      lastMove: { from: [fr, fc], to: [tr, tc], captured },
    };
  }
  if (counts.p1 === 1 && counts.p2 === 1) {
    return {
      ...state,
      board,
      counts,
      winner: 'draw',
      chainFrom: null,
      lastMove: { from: [fr, fc], to: [tr, tc], captured },
    };
  }

  // After capturing, inspect if THIS SAME piece has another CAPTURING move.
  // If yes -> keep turn with chainFrom = [tr, tc] (only capturing moves allowed).
  // If no -> turn immediately passes to opponent!
  if (captured.length > 0) {
    const nextCaptures = getSeegaChainCaptureMoves(board, tr, tc, state.turn);
    if (nextCaptures.length > 0) {
      return {
        ...state,
        board,
        counts,
        chainFrom: [tr, tc],
        noCaptureTurns: 0,
        lastMove: { from: [fr, fc], to: [tr, tc], captured },
      };
    }
  }

  const noCaptureTurns = captured.length > 0 ? 0 : state.noCaptureTurns + 1;
  let nextTurn: PlayerNum = opp;
  let winner: PlayerNum | 'draw' | null = null;

  if (noCaptureTurns >= 40) {
    winner = counts.p1 > counts.p2 ? 1 : counts.p2 > counts.p1 ? 2 : 'draw';
  } else {
    const oppTemp: SeegaState = { ...state, board, turn: opp, chainFrom: null };
    if (getSeegaValidMoves(oppTemp).length === 0) {
      const meTemp: SeegaState = { ...state, board, turn: state.turn, chainFrom: null };
      if (getSeegaValidMoves(meTemp).length === 0) {
        winner = counts.p1 > counts.p2 ? 1 : counts.p2 > counts.p1 ? 2 : 'draw';
      } else {
        nextTurn = state.turn;
      }
    }
  }

  return {
    ...state,
    board,
    turn: nextTurn,
    chainFrom: null,
    winner,
    counts,
    noCaptureTurns,
    lastMove: { from: [fr, fc], to: [tr, tc], captured },
  };
}

export function getSeegaBestMove(
  state: SeegaState,
  opts?: { randomChance?: number; noise?: number; lookahead?: boolean },
): SeegaMove | null {
  const moves = getSeegaValidMoves(state);
  if (moves.length === 0) return null;

  const randomChance = opts?.randomChance ?? 0;
  const noise = opts?.noise ?? 0.35;
  const lookahead = opts?.lookahead ?? false;

  if (randomChance > 0 && Math.random() < randomChance) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  if (state.phase === 'place') {
    const scored = moves.map((m) => {
      const [r, c] = m.to;
      const distCenter = Math.abs(r - 2) + Math.abs(c - 2);
      let score = 5 - distCenter;
      if ((r === 2 && (c === 1 || c === 3)) || (c === 2 && (r === 1 || r === 3))) {
        score += lookahead ? 4.8 : 3.5;
      }
      if (lookahead) {
        // Avoid leaving easy sandwich vulnerabilities on edges
        if (r === 0 || r === 4 || c === 0 || c === 4) score -= 0.4;
      }
      score += Math.random() * noise;
      return { m, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].m;
  }

  const opp: PlayerNum = state.turn === 1 ? 2 : 1;
  let best = moves[0];
  let bestScore = -Infinity;

  for (const m of moves) {
    const next = applySeegaMove(state, m);
    if (!next) continue;
    const myCount = state.turn === 1 ? next.counts.p1 : next.counts.p2;
    const oppCount = state.turn === 1 ? next.counts.p2 : next.counts.p1;
    let score = (myCount - oppCount) * 20;
    if (next.lastMove) score += next.lastMove.captured.length * 38;
    if (next.chainFrom) score += 28; // Chaining captures is huge
    if (m.to[0] === 2 && m.to[1] === 2) score += 9; // Center sanctuary safety
    if (next.winner === state.turn) score += 10000;

    if (lookahead && !next.winner && next.turn === opp) {
      // Simulate opponent's strongest immediate reply
      const oppMoves = getSeegaValidMoves(next);
      let maxOppGain = 0;
      for (const om of oppMoves) {
        const oppNext = applySeegaMove(next, om);
        if (!oppNext) continue;
        const capCount = oppNext.lastMove?.captured.length ?? 0;
        const oppGain = capCount * 32 + (oppNext.winner === opp ? 5000 : 0);
        if (oppGain > maxOppGain) maxOppGain = oppGain;
      }
      score -= maxOppGain * 0.85;
    } else if (next.phase === 'move') {
      const [tr, tc] = m.to;
      for (const [dr, dc] of ORTHO) {
        const aR = tr + dr;
        const aC = tc + dc;
        const bR = tr - dr;
        const bC = tc - dc;
        if (aR >= 0 && aR < 5 && aC >= 0 && aC < 5 && bR >= 0 && bR < 5 && bC >= 0 && bC < 5) {
          if (next.board[aR][aC] === opp && next.board[bR][bC] === 0) score -= 3;
        }
      }
    }

    score += Math.random() * noise;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
