import type { PlayerNum } from '../types/games';

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

export interface ChessMove {
  from: [number, number];
  to: [number, number];
  promotion?: PieceType;
  capture?: boolean;
  castle?: 'k' | 'q';
  enPassant?: boolean;
}

export interface CastlingRights {
  wK: boolean;
  wQ: boolean;
  bK: boolean;
  bQ: boolean;
}

export interface ChessState {
  board: (ChessPiece | null)[][];
  turn: PlayerNum; // 1 = white ('w'), 2 = black ('b')
  castling: CastlingRights;
  enPassant: [number, number] | null;
  halfMoveClock: number;
  winner: PlayerNum | 'draw' | null;
  check: boolean;
  statusText: string | null;
  lastMove: ChessMove | null;
  capturedByP1: PieceType[];
  capturedByP2: PieceType[];
}

export const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function turnColor(turn: PlayerNum): PieceColor {
  return turn === 1 ? 'w' : 'b';
}

function oppColor(color: PieceColor): PieceColor {
  return color === 'w' ? 'b' : 'w';
}

export function createChessState(): ChessState {
  const emptyRow = () => Array<ChessPiece | null>(8).fill(null);
  const back: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
  const board: (ChessPiece | null)[][] = [
    back.map((t) => ({ type: t, color: 'b' })),
    Array.from({ length: 8 }, () => ({ type: 'p', color: 'b' })),
    emptyRow(),
    emptyRow(),
    emptyRow(),
    emptyRow(),
    Array.from({ length: 8 }, () => ({ type: 'p', color: 'w' })),
    back.map((t) => ({ type: t, color: 'w' })),
  ];

  return {
    board,
    turn: 1,
    castling: { wK: true, wQ: true, bK: true, bQ: true },
    enPassant: null,
    halfMoveClock: 0,
    winner: null,
    check: false,
    statusText: null,
    lastMove: null,
    capturedByP1: [],
    capturedByP2: [],
  };
}

function findKing(board: (ChessPiece | null)[][], color: PieceColor): [number, number] | null {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'k') return [r, c];
    }
  }
  return null;
}

function isSquareAttacked(
  board: (ChessPiece | null)[][],
  tr: number,
  tc: number,
  byColor: PieceColor,
): boolean {
  // Pawns
  const pawnDir = byColor === 'w' ? 1 : -1;
  const pr = tr + pawnDir;
  if (pr >= 0 && pr < 8) {
    for (const pc of [tc - 1, tc + 1]) {
      if (pc >= 0 && pc < 8) {
        const p = board[pr][pc];
        if (p && p.color === byColor && p.type === 'p') return true;
      }
    }
  }
  // Knights
  const knightSteps: [number, number][] = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightSteps) {
    const r = tr + dr;
    const c = tc + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p && p.color === byColor && p.type === 'n') return true;
    }
  }
  // King
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = tr + dr;
      const c = tc + dc;
      if (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const p = board[r][c];
        if (p && p.color === byColor && p.type === 'k') return true;
      }
    }
  }
  // Rook / Queen lines
  const ortho: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of ortho) {
    let r = tr + dr;
    let c = tc + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }
  // Bishop / Queen diagonals
  const diag: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diag) {
    let r = tr + dr;
    let c = tc + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      r += dr;
      c += dc;
    }
  }
  return false;
}

export function isInCheck(board: (ChessPiece | null)[][], color: PieceColor): boolean {
  const king = findKing(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king[0], king[1], oppColor(color));
}

function cloneBoard(board: (ChessPiece | null)[][]): (ChessPiece | null)[][] {
  return board.map((row) => row.map((p) => (p ? { ...p } : null)));
}

function generatePseudoMoves(state: ChessState, color: PieceColor): ChessMove[] {
  const moves: ChessMove[] = [];
  const board = state.board;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;

      if (p.type === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const promoRow = color === 'w' ? 0 : 7;

        const r1 = r + dir;
        if (r1 >= 0 && r1 < 8 && !board[r1][c]) {
          if (r1 === promoRow) {
            moves.push({ from: [r, c], to: [r1, c], promotion: 'q' });
          } else {
            moves.push({ from: [r, c], to: [r1, c] });
            const r2 = r + dir * 2;
            if (r === startRow && !board[r2][c]) {
              moves.push({ from: [r, c], to: [r2, c] });
            }
          }
        }
        // captures
        for (const dc of [-1, 1]) {
          const nc = c + dc;
          if (r1 < 0 || r1 >= 8 || nc < 0 || nc >= 8) continue;
          const target = board[r1][nc];
          if (target && target.color !== color) {
            moves.push({
              from: [r, c],
              to: [r1, nc],
              capture: true,
              promotion: r1 === promoRow ? 'q' : undefined,
            });
          } else if (
            state.enPassant &&
            state.enPassant[0] === r1 &&
            state.enPassant[1] === nc
          ) {
            moves.push({
              from: [r, c],
              to: [r1, nc],
              capture: true,
              enPassant: true,
            });
          }
        }
      } else if (p.type === 'n') {
        const steps: [number, number][] = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1],
        ];
        for (const [dr, dc] of steps) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
          const t = board[nr][nc];
          if (!t || t.color !== color) {
            moves.push({ from: [r, c], to: [nr, nc], capture: Boolean(t) });
          }
        }
      } else if (p.type === 'b' || p.type === 'r' || p.type === 'q') {
        const dirs: [number, number][] = [];
        if (p.type === 'b' || p.type === 'q') {
          dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        }
        if (p.type === 'r' || p.type === 'q') {
          dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
        }
        for (const [dr, dc] of dirs) {
          let nr = r + dr;
          let nc = c + dc;
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const t = board[nr][nc];
            if (!t) {
              moves.push({ from: [r, c], to: [nr, nc] });
            } else {
              if (t.color !== color) {
                moves.push({ from: [r, c], to: [nr, nc], capture: true });
              }
              break;
            }
            nr += dr;
            nc += dc;
          }
        }
      } else if (p.type === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) continue;
            const t = board[nr][nc];
            if (!t || t.color !== color) {
              moves.push({ from: [r, c], to: [nr, nc], capture: Boolean(t) });
            }
          }
        }
        // Castling
        const row = color === 'w' ? 7 : 0;
        const opp = oppColor(color);
        if (r === row && c === 4 && !isSquareAttacked(board, row, 4, opp)) {
          const canK = color === 'w' ? state.castling.wK : state.castling.bK;
          const canQ = color === 'w' ? state.castling.wQ : state.castling.bQ;
          if (
            canK &&
            !board[row][5] &&
            !board[row][6] &&
            board[row][7]?.type === 'r' &&
            board[row][7]?.color === color &&
            !isSquareAttacked(board, row, 5, opp) &&
            !isSquareAttacked(board, row, 6, opp)
          ) {
            moves.push({ from: [row, 4], to: [row, 6], castle: 'k' });
          }
          if (
            canQ &&
            !board[row][3] &&
            !board[row][2] &&
            !board[row][1] &&
            board[row][0]?.type === 'r' &&
            board[row][0]?.color === color &&
            !isSquareAttacked(board, row, 3, opp) &&
            !isSquareAttacked(board, row, 2, opp)
          ) {
            moves.push({ from: [row, 4], to: [row, 2], castle: 'q' });
          }
        }
      }
    }
  }
  return moves;
}

function executeRawMove(board: (ChessPiece | null)[][], move: ChessMove): {
  nextBoard: (ChessPiece | null)[][];
  capturedType: PieceType | null;
} {
  const nextBoard = cloneBoard(board);
  const [fr, fc] = move.from;
  const [tr, tc] = move.to;
  const piece = nextBoard[fr][fc];
  if (!piece) return { nextBoard, capturedType: null };

  let capturedType: PieceType | null = nextBoard[tr][tc]?.type ?? null;
  if (move.enPassant) {
    capturedType = 'p';
    nextBoard[fr][tc] = null;
  }

  nextBoard[fr][fc] = null;
  nextBoard[tr][tc] = move.promotion ? { type: move.promotion, color: piece.color } : piece;

  if (move.castle === 'k') {
    nextBoard[tr][5] = nextBoard[tr][7];
    nextBoard[tr][7] = null;
  } else if (move.castle === 'q') {
    nextBoard[tr][3] = nextBoard[tr][0];
    nextBoard[tr][0] = null;
  }

  return { nextBoard, capturedType };
}

export function getChessLegalMoves(state: ChessState): ChessMove[] {
  if (state.winner) return [];
  const color = turnColor(state.turn);
  return generatePseudoMoves(state, color).filter((m) => {
    const target = state.board[m.to[0]][m.to[1]];
    if (target?.type === 'k') return false;
    const { nextBoard } = executeRawMove(state.board, m);
    return !isInCheck(nextBoard, color);
  });
}

export function getChessMovesFrom(state: ChessState, r: number, c: number): ChessMove[] {
  return getChessLegalMoves(state).filter((m) => m.from[0] === r && m.from[1] === c);
}

export function applyChessMove(state: ChessState, move: ChessMove): ChessState | null {
  const legal = getChessLegalMoves(state);
  const found = legal.find(
    (m) =>
      m.from[0] === move.from[0] &&
      m.from[1] === move.from[1] &&
      m.to[0] === move.to[0] &&
      m.to[1] === move.to[1],
  );
  if (!found) return null;

  const actualMove: ChessMove = {
    ...found,
    promotion: found.promotion ? move.promotion ?? 'q' : undefined,
  };

  const piece = state.board[actualMove.from[0]][actualMove.from[1]]!;
  const { nextBoard, capturedType } = executeRawMove(state.board, actualMove);

  const castling: CastlingRights = { ...state.castling };
  if (piece.type === 'k') {
    if (piece.color === 'w') {
      castling.wK = false;
      castling.wQ = false;
    } else {
      castling.bK = false;
      castling.bQ = false;
    }
  }
  if (actualMove.from[0] === 7 && actualMove.from[1] === 0) castling.wQ = false;
  if (actualMove.from[0] === 7 && actualMove.from[1] === 7) castling.wK = false;
  if (actualMove.from[0] === 0 && actualMove.from[1] === 0) castling.bQ = false;
  if (actualMove.from[0] === 0 && actualMove.from[1] === 7) castling.bK = false;
  if (actualMove.to[0] === 7 && actualMove.to[1] === 0) castling.wQ = false;
  if (actualMove.to[0] === 7 && actualMove.to[1] === 7) castling.wK = false;
  if (actualMove.to[0] === 0 && actualMove.to[1] === 0) castling.bQ = false;
  if (actualMove.to[0] === 0 && actualMove.to[1] === 7) castling.bK = false;

  let enPassant: [number, number] | null = null;
  if (piece.type === 'p' && Math.abs(actualMove.to[0] - actualMove.from[0]) === 2) {
    enPassant = [(actualMove.from[0] + actualMove.to[0]) / 2, actualMove.from[1]];
  }

  const nextTurn: PlayerNum = state.turn === 1 ? 2 : 1;
  const nextColor = turnColor(nextTurn);
  const check = isInCheck(nextBoard, nextColor);
  const halfMoveClock =
    piece.type === 'p' || capturedType ? 0 : state.halfMoveClock + 1;

  const capturedByP1 =
    state.turn === 1 && capturedType
      ? [...state.capturedByP1, capturedType]
      : state.capturedByP1;
  const capturedByP2 =
    state.turn === 2 && capturedType
      ? [...state.capturedByP2, capturedType]
      : state.capturedByP2;

  const nextState: ChessState = {
    board: nextBoard,
    turn: nextTurn,
    castling,
    enPassant,
    halfMoveClock,
    winner: null,
    check,
    statusText: check ? 'كش ملك!' : null,
    lastMove: actualMove,
    capturedByP1,
    capturedByP2,
  };

  const oppMoves = getChessLegalMoves(nextState);
  if (oppMoves.length === 0) {
    if (check) {
      nextState.winner = state.turn;
      nextState.statusText = 'كش مات!';
    } else {
      nextState.winner = 'draw';
      nextState.statusText = 'تعادل (حصار)';
    }
  } else if (halfMoveClock >= 100) {
    nextState.winner = 'draw';
    nextState.statusText = 'تعادل';
  }

  return nextState;
}

const CENTER_BONUS = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 8, 8, 8, 8, 8, 8, 5],
  [2, 5, 12, 16, 16, 12, 5, 2],
  [2, 6, 14, 24, 24, 14, 6, 2],
  [2, 6, 14, 24, 24, 14, 6, 2],
  [2, 5, 12, 16, 16, 12, 5, 2],
  [5, 8, 8, 8, 8, 8, 8, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

function evaluateChess(state: ChessState, rootColor: PieceColor): number {
  if (state.winner) {
    if (state.winner === 'draw') return 0;
    return turnColor(state.winner) === rootColor ? 50000 : -50000;
  }

  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (!p) continue;
      let val = PIECE_VALUES[p.type];
      if (p.type !== 'k') {
        val += CENTER_BONUS[r][c];
      }
      if (p.type === 'p') {
        val += (p.color === 'w' ? 6 - r : r - 1) * 10;
      }
      score += p.color === rootColor ? val : -val;
    }
  }
  return score;
}

function chessMinimax(
  state: ChessState,
  depth: number,
  alpha: number,
  beta: number,
  rootColor: PieceColor,
): number {
  if (depth === 0 || state.winner) return evaluateChess(state, rootColor);
  const moves = getChessLegalMoves(state);
  if (moves.length === 0) return evaluateChess(state, rootColor);

  // Order captures first for fast pruning
  moves.sort((a, b) => (b.capture ? 1 : 0) - (a.capture ? 1 : 0));

  const maximizing = turnColor(state.turn) === rootColor;
  if (maximizing) {
    let best = -Infinity;
    for (const m of moves) {
      const next = applyChessMove(state, m)!;
      best = Math.max(best, chessMinimax(next, depth - 1, alpha, beta, rootColor));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of moves) {
      const next = applyChessMove(state, m)!;
      best = Math.min(best, chessMinimax(next, depth - 1, alpha, beta, rootColor));
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
    return best;
  }
}

export function getChessBestMove(
  state: ChessState,
  opts?: { depth?: number; noise?: number; randomChance?: number },
): ChessMove | null {
  const moves = getChessLegalMoves(state);
  if (moves.length === 0) return null;

  const depth = Math.max(0, Math.min(2, opts?.depth ?? 1));
  const noise = opts?.noise ?? 4;
  const randomChance = opts?.randomChance ?? 0;

  if (randomChance > 0 && Math.random() < randomChance) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const rootColor = turnColor(state.turn);
  moves.sort((a, b) => (b.capture ? 1 : 0) - (a.capture ? 1 : 0));

  // Keep depth-2 crisp and snappy on mobile when branching factor is huge
  const effectiveDepth = depth === 2 && moves.length > 26 ? 1 : depth;

  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const next = applyChessMove(state, m)!;
    const score =
      (effectiveDepth === 0
        ? evaluateChess(next, rootColor)
        : chessMinimax(next, effectiveDepth, -Infinity, Infinity, rootColor)) +
      (noise > 0 ? Math.random() * noise : 0);
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}
