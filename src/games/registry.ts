import type { GameId } from '../types/games';
import { createCheckersState } from './checkers';
import { createChessState } from './chess';
import { createConnect4State } from './connect4';
import { createKalbTafarState } from './kalbTafar';
import { createLudoState, type LudoPlayerNum } from './ludo';
import { createSafarjatState } from './safarjat';
import { createSeegaState } from './seega';
import { createBackgammonState } from './backgammon';
import { createHareegState } from './hareeg';

export function createInitialGameState(
  gameId: GameId,
  ludoPlayerCount: 2 | 3 | 4 = 2,
  ludoPlayerColor: LudoPlayerNum = 1,
): unknown {
  switch (gameId) {
    case 'seega':
      return createSeegaState();
    case 'safarjat':
      return createSafarjatState();
    case 'kalb_tafar':
      return createKalbTafarState();
    case 'chess':
      return createChessState();
    case 'dama':
      return createCheckersState();
    case 'ludo':
      return createLudoState(ludoPlayerCount, ludoPlayerColor);
    case 'connect4':
      return createConnect4State();
    case 'backgammon':
      return createBackgammonState();
    case 'hareeg':
      return createHareegState();
  }
}
