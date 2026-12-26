import type { PlayerNum } from '../types/games';

export const C4_ROWS = 6;
export const C4_COLS = 7;

export type C4Cell = 0 | 1 | 2;

export interface Connect4State {
  board: C4Cell[][];
  turn: PlayerNum;
  winner: PlayerNum | 'draw' | null;
  winningCells: [number, number][];
  lastMove: [number, number] | null;
  moves: number;
}

export interface Connect4Hint {
  col: number;
}

export function createConnect4State(): Connect4State {
  return {
    board: Array.from({ length: C4_ROWS }, () => Array<C4Cell>(C4_COLS).fill(0)),
    turn: 1,
    winner: null,
    winningCells: [],
    lastMove: null,
    moves: 0,
  };
}

function getDropRow(board: C4Cell[][], col: number): number {
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) return r;
  }
  return -1;
}

export function getC4ValidCols(state: Connect4State): number[] {
  if (state.winner) return [];
  const cols: number[] = [];
  for (let c = 0; c < C4_COLS; c++) {
    if (state.board[0][c] === 0) cols.push(c);
  }
  return cols;
}

function findWinner(board: C4Cell[][]): { winner: PlayerNum | null; cells: [number, number][] } {
  const dirs: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      const p = board[r][c];
      if (p === 0) continue;
      for (const [dr, dc] of dirs) {
        const cells: [number, number][] = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= C4_ROWS || nc < 0 || nc >= C4_COLS || board[nr][nc] !== p) break;
          cells.push([nr, nc]);
        }
        if (cells.length === 4) return { winner: p, cells };
      }
    }
  }
  return { winner: null, cells: [] };
}

export function applyConnect4Move(state: Connect4State, col: number): Connect4State | null {
  if (state.winner || col < 0 || col >= C4_COLS) return null;
  const row = getDropRow(state.board, col);
  if (row === -1) return null;

  const board = state.board.map((r) => [...r]);
  board[row][col] = state.turn;
  const moves = state.moves + 1;
  const { winner, cells } = findWinner(board);

  return {
    board,
    turn: state.turn === 1 ? 2 : 1,
    winner: winner ?? (moves === C4_ROWS * C4_COLS ? 'draw' : null),
    winningCells: cells,
    lastMove: [row, col],
    moves,
  };
}

function scoreWindow(win: C4Cell[], p: PlayerNum): number {
  const opp: PlayerNum = p === 1 ? 2 : 1;
  let mine = 0;
  let theirs = 0;
  let empty = 0;
  for (const v of win) {
    if (v === p) mine++;
    else if (v === opp) theirs++;
    else empty++;
  }
  if (mine === 4) return 10000;
  if (mine === 3 && empty === 1) return 12;
  if (mine === 2 && empty === 2) return 3;
  if (theirs === 3 && empty === 1) return -9;
  return 0;
}

function evaluateBoard(board: C4Cell[][], p: PlayerNum): number {
  let score = 0;
  const center = Math.floor(C4_COLS / 2);
  for (let r = 0; r < C4_ROWS; r++) {
    if (board[r][center] === p) score += 4;
  }
  // horizontal
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      score += scoreWindow([board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]], p);
    }
  }
  // vertical
  for (let c = 0; c < C4_COLS; c++) {
    for (let r = 0; r <= C4_ROWS - 4; r++) {
      score += scoreWindow([board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]], p);
    }
  }
  // diag down-right
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 0; c <= C4_COLS - 4; c++) {
      score += scoreWindow(
        [board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]],
        p,
      );
    }
  }
  // diag down-left
  for (let r = 0; r <= C4_ROWS - 4; r++) {
    for (let c = 3; c < C4_COLS; c++) {
      score += scoreWindow(
        [board[r][c], board[r + 1][c - 1], board[r + 2][c - 2], board[r + 3][c - 3]],
        p,
      );
    }
  }
  return score;
}

function minimax(
  state: Connect4State,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  rootPlayer: PlayerNum,
): { col: number; score: number } {
  const valid = getC4ValidCols(state);
  if (state.winner === rootPlayer) return { col: -1, score: 100000 + depth };
  if (state.winner && state.winner !== 'draw') return { col: -1, score: -100000 - depth };
  if (state.winner === 'draw' || valid.length === 0 || depth === 0) {
    return { col: -1, score: evaluateBoard(state.board, rootPlayer) };
  }

  // Prefer center columns for better pruning
  const ordered = [...valid].sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3));
  let bestCol = ordered[0];

  if (maximizing) {
    let value = -Infinity;
    for (const col of ordered) {
      const next = applyConnect4Move(state, col)!;
      const res = minimax(next, depth - 1, alpha, beta, false, rootPlayer);
      if (res.score > value) {
        value = res.score;
        bestCol = col;
      }
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: value };
  } else {
    let value = Infinity;
    for (const col of ordered) {
      const next = applyConnect4Move(state, col)!;
      const res = minimax(next, depth - 1, alpha, beta, true, rootPlayer);
      if (res.score < value) {
        value = res.score;
        bestCol = col;
      }
      beta = Math.min(beta, value);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: value };
  }
}

export function getConnect4BestCol(state: Connect4State): number | null {
  const valid = getC4ValidCols(state);
  if (valid.length === 0) return null;
  if (state.moves === 0) return 3;
  const { col } = minimax(state, 4, -Infinity, Infinity, true, state.turn);
  return col !== -1 ? col : valid[0];
}
