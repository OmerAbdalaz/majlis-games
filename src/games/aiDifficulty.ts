import type { AiDifficulty } from '../types/games';
import { getSeegaBestMove, getSeegaValidMoves, type SeegaMove, type SeegaState } from './seega';
import {
  getSafarjatBestMove,
  getSafarjatValidMoves,
  type SafarjatMove,
  type SafarjatState,
} from './safarjat';
import { getKalbBestMove, getKalbValidMoves, type KalbMove, type KalbTafarState } from './kalbTafar';
import { getChessBestMove, getChessLegalMoves, type ChessMove, type ChessState } from './chess';
import {
  getCheckersBestMove,
  getCheckersValidMoves,
  type CheckersMove,
  type CheckersState,
} from './checkers';
import { getLudoBestToken, getLudoValidTokens, type LudoState } from './ludo';
import { getC4ValidCols, getConnect4BestCol, type Connect4State } from './connect4';

function pickRandom<T>(list: T[]): T | null {
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

function chooseByDifficulty<T>(
  best: T | null,
  valid: T[],
  difficulty: AiDifficulty,
): T | null {
  if (valid.length === 0) return best;
  if (difficulty === 'hard') return best ?? pickRandom(valid);
  if (difficulty === 'easy') {
    return Math.random() < 0.72 ? pickRandom(valid) : best ?? pickRandom(valid);
  }
  // medium: smart majority with natural occasional mistakes
  return Math.random() < 0.6 ? best ?? pickRandom(valid) : pickRandom(valid);
}

function chooseByLevel<T>(best: T | null, valid: T[], level: number): T | null {
  if (valid.length === 0) return best;
  const lv = Math.max(1, Math.min(12, Math.floor(level)));
  const randomChance = [0.82, 0.68, 0.55, 0.43, 0.34, 0.27, 0.20, 0.14, 0.09, 0.05, 0.02, 0][lv - 1];
  return Math.random() < randomChance ? pickRandom(valid) : (best ?? pickRandom(valid));
}

export function pickSeegaAiMove(state: SeegaState, difficulty: AiDifficulty): SeegaMove | null {
  return chooseByDifficulty(getSeegaBestMove(state), getSeegaValidMoves(state), difficulty);
}

/** Smooth 12-level progression for Seega: Level 1 (beginner) -> Level 12 (grandmaster) */
export function pickSeegaLevelMove(state: SeegaState, level: number): SeegaMove | null {
  const lv = Math.max(1, Math.min(12, Math.floor(level)));
  const randomByLevel = [0.78, 0.62, 0.46, 0.34, 0.24, 0.16, 0.1, 0.06, 0.02, 0, 0, 0];
  const noiseByLevel = [6, 5, 4, 3, 2.2, 1.6, 1.1, 0.7, 0.4, 0.25, 0.1, 0];
  return getSeegaBestMove(state, {
    randomChance: randomByLevel[lv - 1],
    noise: noiseByLevel[lv - 1],
    lookahead: lv >= 8,
  });
}

export function pickSafarjatLevelMove(state: SafarjatState, level: number): SafarjatMove | null {
  return chooseByLevel(getSafarjatBestMove(state), getSafarjatValidMoves(state), level);
}

export function pickKalbLevelMove(state: KalbTafarState, level: number): KalbMove | null {
  return chooseByLevel(getKalbBestMove(state), getKalbValidMoves(state), level);
}

export function pickCheckersLevelMove(state: CheckersState, level: number): CheckersMove | null {
  return chooseByLevel(getCheckersBestMove(state), getCheckersValidMoves(state), level);
}

export function pickLudoLevelToken(state: LudoState, level: number): number | null {
  return chooseByLevel(getLudoBestToken(state), getLudoValidTokens(state), level);
}

export function pickConnect4LevelCol(state: Connect4State, level: number): number | null {
  return chooseByLevel(getConnect4BestCol(state), getC4ValidCols(state), level);
}

export function pickSafarjatAiMove(
  state: SafarjatState,
  difficulty: AiDifficulty,
): SafarjatMove | null {
  return chooseByDifficulty(getSafarjatBestMove(state), getSafarjatValidMoves(state), difficulty);
}

export function pickKalbAiMove(state: KalbTafarState, difficulty: AiDifficulty): KalbMove | null {
  return chooseByDifficulty(getKalbBestMove(state), getKalbValidMoves(state), difficulty);
}

export function pickChessAiMove(state: ChessState, difficulty: AiDifficulty): ChessMove | null {
  return chooseByDifficulty(getChessBestMove(state), getChessLegalMoves(state), difficulty);
}

/** Smooth 12-level progression for Chess: Level 1 (beginner) -> Level 12 (grandmaster) */
export function pickChessLevelMove(state: ChessState, level: number): ChessMove | null {
  const lv = Math.max(1, Math.min(12, Math.floor(level)));
  const randomByLevel = [0.8, 0.62, 0.45, 0.3, 0.18, 0.12, 0.07, 0.03, 0, 0, 0, 0];
  const noiseByLevel = [120, 95, 70, 50, 38, 26, 18, 10, 6, 3, 1, 0];
  const depth = lv <= 4 ? 0 : lv <= 8 ? 1 : 2;
  return getChessBestMove(state, {
    depth,
    noise: noiseByLevel[lv - 1],
    randomChance: randomByLevel[lv - 1],
  });
}

export function pickCheckersAiMove(
  state: CheckersState,
  difficulty: AiDifficulty,
): CheckersMove | null {
  return chooseByDifficulty(getCheckersBestMove(state), getCheckersValidMoves(state), difficulty);
}

export function pickLudoAiToken(state: LudoState, difficulty: AiDifficulty): number | null {
  return chooseByDifficulty(getLudoBestToken(state), getLudoValidTokens(state), difficulty);
}

export function pickConnect4AiCol(state: Connect4State, difficulty: AiDifficulty): number | null {
  return chooseByDifficulty(getConnect4BestCol(state), getC4ValidCols(state), difficulty);
}
