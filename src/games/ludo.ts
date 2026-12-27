export type LudoPlayerNum = 1 | 2 | 3 | 4;

// Classic 15x15 Ludo track coordinates (52 outer squares clockwise)
export const LUDO_TRACK: [number, number][] = [
  // 0-4: left-top going right (P3 Emerald starts at 0)
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  // 5-10: going up column 6
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  // 11: top middle
  [0, 7],
  // 12-17: going down column 8 (P2 Ruby starts at 13)
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  // 18-23: going right row 6
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  // 24: right middle
  [7, 14],
  // 25-30: going left row 8 (P4 Sapphire starts at 26)
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  // 31-36: going down column 8
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  // 37: bottom middle
  [14, 7],
  // 38-43: going up column 6 (P1 Gold starts at 39)
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  // 44-49: going left row 8
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  // 50: left middle
  [7, 0],
  // 51: corner before 0
  [6, 0],
];

// P1 (Gold / Bottom-Left corner base) starts at track index 39
// P2 (Ruby / Top-Right corner base) starts at track index 13
// P3 (Emerald / Top-Left corner base) starts at track index 0
// P4 (Sapphire / Bottom-Right corner base) starts at track index 26
export const LUDO_START_INDEX: Record<LudoPlayerNum, number> = {
  1: 39,
  2: 13,
  3: 0,
  4: 26,
};

// Home columns leading into center (7, 7): 5 steps + final goal at index 56
export const LUDO_HOME_PATH: Record<LudoPlayerNum, [number, number][]> = {
  1: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [7, 7]],
  2: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [7, 7]],
  3: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 7]],
  4: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 7]],
};

export const LUDO_BASE_SLOTS: Record<LudoPlayerNum, [number, number][]> = {
  1: [[11, 2], [11, 3], [12, 2], [12, 3]],
  2: [[2, 11], [2, 12], [3, 11], [3, 12]],
  3: [[2, 2], [2, 3], [3, 2], [3, 3]],
  4: [[11, 11], [11, 12], [12, 11], [12, 12]],
};

export const LUDO_SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);

export interface LudoPlayerMeta {
  id: LudoPlayerNum;
  name: string;
  dotColor: string;
  textColor: string;
  bgTint: string;
  borderColor: string;
  activeGlow: string;
}

export const LUDO_PLAYER_META: Record<LudoPlayerNum, LudoPlayerMeta> = {
  1: {
    id: 1,
    name: 'الأصفر الذهبي',
    dotColor: '#FACC15',
    textColor: '#FEF08A',
    bgTint: 'rgba(199, 155, 44, 0.24)',
    borderColor: '#EAB308',
    activeGlow: 'rgba(250, 204, 21, 0.78)',
  },
  2: {
    id: 2,
    name: 'الأحمر',
    dotColor: '#EF4444',
    textColor: '#FECACA',
    bgTint: 'rgba(169, 45, 45, 0.28)',
    borderColor: '#EF4444',
    activeGlow: 'rgba(239, 68, 68, 0.75)',
  },
  3: {
    id: 3,
    name: 'الأخضر',
    dotColor: '#22C55E',
    textColor: '#BBF7D0',
    bgTint: 'rgba(25, 115, 78, 0.3)',
    borderColor: '#22C55E',
    activeGlow: 'rgba(34, 197, 94, 0.72)',
  },
  4: {
    id: 4,
    name: 'الأزرق',
    dotColor: '#3B82F6',
    textColor: '#BFDBFE',
    bgTint: 'rgba(37, 90, 148, 0.32)',
    borderColor: '#3B82F6',
    activeGlow: 'rgba(59, 130, 246, 0.72)',
  },
};

export interface LudoPlayerDieState {
  value: number;
  rollCount: number;
  missedSixes?: number;
}

// Each token's progress: -1 = in base, 0..50 = on outer track, 51..55 = home lane, 56 = finished!
export interface LudoState {
  playerCount?: 2 | 3 | 4;
  humanPlayer?: LudoPlayerNum;
  tokens: { p1: number[]; p2: number[]; p3?: number[]; p4?: number[] };
  turn: LudoPlayerNum;
  die: number | null;
  rolled: boolean;
  winner: LudoPlayerNum | null;
  lastMove: { player: LudoPlayerNum; tokenIdx: number; captured: boolean } | null;
  sixStreak: number;
  forfeitTurn?: boolean;
  lastDie?: number | null;
  rollCount?: number;
  playerDice?: Partial<Record<LudoPlayerNum, LudoPlayerDieState>>;
  diceQueue?: number[];
}

// Clockwise order around the board: Bottom-Left (1) -> Top-Left (3) -> Top-Right (2) -> Bottom-Right (4)
const LUDO_CLOCKWISE_ORDER: LudoPlayerNum[] = [1, 3, 2, 4];
const LUDO_OPPOSITE_PLAYER: Record<LudoPlayerNum, LudoPlayerNum> = {
  1: 2,
  2: 1,
  3: 4,
  4: 3,
};

export function getLudoActivePlayers(
  stateOrCount: LudoState | 2 | 3 | 4,
  humanPlayerArg?: LudoPlayerNum,
): LudoPlayerNum[] {
  const count = typeof stateOrCount === 'number' ? stateOrCount : (stateOrCount.playerCount ?? 2);
  const starter: LudoPlayerNum =
    typeof stateOrCount === 'number'
      ? (humanPlayerArg ?? 1)
      : (stateOrCount.humanPlayer ?? humanPlayerArg ?? 1);

  if (count === 2) {
    return [starter, LUDO_OPPOSITE_PLAYER[starter]];
  }
  const startIdx = LUDO_CLOCKWISE_ORDER.indexOf(starter);
  const rotated = [
    ...LUDO_CLOCKWISE_ORDER.slice(startIdx),
    ...LUDO_CLOCKWISE_ORDER.slice(0, startIdx),
  ];
  if (count === 3) return rotated.slice(0, 3);
  return rotated;
}

export function getNextLudoPlayer(state: LudoState, current: LudoPlayerNum): LudoPlayerNum {
  const order = getLudoActivePlayers(state);
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}

export function getLudoTokens(tokens: LudoState['tokens'], player: LudoPlayerNum): number[] {
  if (player === 1) return tokens.p1;
  if (player === 2) return tokens.p2;
  if (player === 3) return tokens.p3 ?? [-1, -1, -1, -1];
  return tokens.p4 ?? [-1, -1, -1, -1];
}

function setLudoTokens(
  tokens: LudoState['tokens'],
  player: LudoPlayerNum,
  next: number[],
): LudoState['tokens'] {
  if (player === 1) return { ...tokens, p1: next };
  if (player === 2) return { ...tokens, p2: next };
  if (player === 3) return { ...tokens, p3: next };
  return { ...tokens, p4: next };
}

export function createLudoState(
  playerCount: 2 | 3 | 4 = 2,
  humanPlayer: LudoPlayerNum = 1,
): LudoState {
  return {
    playerCount,
    humanPlayer,
    tokens: {
      p1: [-1, -1, -1, -1],
      p2: [-1, -1, -1, -1],
      p3: [-1, -1, -1, -1],
      p4: [-1, -1, -1, -1],
    },
    turn: humanPlayer,
    die: null,
    rolled: false,
    winner: null,
    lastMove: null,
    sixStreak: 0,
    forfeitTurn: false,
    lastDie: null,
    rollCount: 0,
    playerDice: {},
    diceQueue: [],
  };
}

export function getTokenCoord(
  player: LudoPlayerNum,
  tokenIdx: number,
  progress: number,
): [number, number] {
  if (progress === -1) return LUDO_BASE_SLOTS[player][tokenIdx];
  if (progress <= 50) {
    const absIdx = (LUDO_START_INDEX[player] + progress) % 52;
    return LUDO_TRACK[absIdx];
  }
  const laneIdx = Math.min(5, progress - 51);
  return LUDO_HOME_PATH[player][laneIdx];
}

export function getLudoTrackIndex(player: LudoPlayerNum, progress: number): number | null {
  if (progress < 0 || progress > 50) return null;
  return (LUDO_START_INDEX[player] + progress) % 52;
}

export function getLudoValidTokens(state: LudoState): number[] {
  if (state.winner || state.forfeitTurn || !state.rolled || state.die === null) return [];
  const die = state.die;
  const list = getLudoTokens(state.tokens, state.turn);
  const valid: number[] = [];

  for (let i = 0; i < 4; i++) {
    const prog = list[i];
    if (prog === 56) continue; // Already home
    if (prog === -1) {
      if (die === 6) valid.push(i);
    } else if (prog + die <= 56) {
      valid.push(i);
    }
  }
  return valid;
}

export function rollLudoDie(state: LudoState): LudoState {
  if (state.winner || state.rolled) return state;
  let nextPlayerDice = { ...(state.playerDice ?? {}) };
  let missedSixes = nextPlayerDice[state.turn]?.missedSixes ?? 0;
  let rollCount = state.rollCount ?? 0;
  let sixStreak = state.sixStreak;
  const diceQueue: number[] = [];
  let forfeitTurn = false;

  while (true) {
    const die = missedSixes >= 3 ? 6 : 1 + Math.floor(Math.random() * 6);
    const previous = nextPlayerDice[state.turn];
    missedSixes = die === 6 ? 0 : missedSixes + 1;
    rollCount++;
    nextPlayerDice = {
      ...nextPlayerDice,
      [state.turn]: {
        value: die,
        rollCount: (previous?.rollCount ?? 0) + 1,
        missedSixes,
      },
    };
    diceQueue.push(die);
    if (die !== 6) break;
    sixStreak++;
    if (sixStreak >= 3) {
      forfeitTurn = true;
      break;
    }
  }

  let rolledState: LudoState = {
    ...state,
    die: diceQueue[0],
    rolled: true,
    forfeitTurn,
    lastDie: nextPlayerDice[state.turn]?.value ?? null,
    rollCount,
    playerDice: nextPlayerDice,
    diceQueue,
    sixStreak: forfeitTurn ? sixStreak : 0,
  };

  if (!forfeitTurn) {
    for (let index = 0; index < diceQueue.length; index++) {
      const candidate: LudoState = {
        ...rolledState,
        die: diceQueue[index],
        diceQueue: diceQueue.slice(index),
      };
      if (getLudoValidTokens(candidate).length > 0) return candidate;
    }
  }
  return rolledState;
}

export function passLudoTurn(state: LudoState): LudoState {
  return {
    ...state,
    turn: getNextLudoPlayer(state, state.turn),
    die: null,
    rolled: false,
    sixStreak: 0,
    forfeitTurn: false,
    diceQueue: [],
  };
}

export function applyLudoMove(state: LudoState, tokenIdx: number): LudoState | null {
  const valid = getLudoValidTokens(state);
  if (!valid.includes(tokenIdx) || state.die === null) return null;

  const die = state.die;
  const p = state.turn;
  const activePlayers = getLudoActivePlayers(state);

  let tokens = {
    p1: [...state.tokens.p1],
    p2: [...state.tokens.p2],
    p3: [...(state.tokens.p3 ?? [-1, -1, -1, -1])],
    p4: [...(state.tokens.p4 ?? [-1, -1, -1, -1])],
  };

  const myTokens = [...getLudoTokens(tokens, p)];
  const curr = myTokens[tokenIdx];
  const nextProg = curr === -1 ? 0 : curr + die;
  myTokens[tokenIdx] = nextProg;
  tokens = { ...tokens, ...setLudoTokens(tokens, p, myTokens) } as typeof tokens;

  // Capture check on outer track (non-safe squares) against ALL active opponents
  let captured = false;
  const myAbs = getLudoTrackIndex(p, nextProg);
  if (myAbs !== null && !LUDO_SAFE_TRACK_INDICES.has(myAbs)) {
    for (const opp of activePlayers) {
      if (opp === p) continue;
      const oppTokens = [...getLudoTokens(tokens, opp)];
      let oppChanged = false;
      for (let j = 0; j < 4; j++) {
        const oppAbs = getLudoTrackIndex(opp, oppTokens[j]);
        if (oppAbs === myAbs) {
          oppTokens[j] = -1;
          oppChanged = true;
          captured = true;
        }
      }
      if (oppChanged) {
        tokens = { ...tokens, ...setLudoTokens(tokens, opp, oppTokens) } as typeof tokens;
      }
    }
  }

  const finishedCount = myTokens.filter((v) => v === 56).length;
  if (finishedCount === 4) {
    return {
      ...state,
      tokens,
      turn: p,
      die,
      rolled: false,
      winner: p,
      lastMove: { player: p, tokenIdx, captured },
      sixStreak: 0,
      forfeitTurn: false,
      diceQueue: [],
    };
  }

  const remainingDice = (state.diceQueue ?? []).slice(1);
  for (let index = 0; index < remainingDice.length; index++) {
    const nextState: LudoState = {
      ...state,
      tokens,
      turn: p,
      die: remainingDice[index],
      rolled: true,
      winner: null,
      lastMove: { player: p, tokenIdx, captured },
      diceQueue: remainingDice.slice(index),
      forfeitTurn: false,
    };
    if (getLudoValidTokens(nextState).length > 0) return nextState;
  }

  // Captures and reaching home grant another roll after the queued dice are used.
  const reachedGoal = nextProg === 56;
  const extraTurn =
    captured ||
    reachedGoal ||
    ((state.diceQueue?.length ?? 0) === 0 && die === 6 && state.sixStreak < 2);

  return {
    ...state,
    tokens,
    turn: extraTurn ? p : getNextLudoPlayer(state, p),
    die: null,
    rolled: false,
    winner: null,
    lastMove: { player: p, tokenIdx, captured },
    sixStreak: die === 6 && extraTurn ? state.sixStreak + 1 : 0,
    forfeitTurn: false,
    diceQueue: [],
  };
}

export function getLudoBestToken(state: LudoState): number | null {
  const valid = getLudoValidTokens(state);
  if (valid.length === 0 || state.die === null) return null;
  if (valid.length === 1) return valid[0];

  const p = state.turn;
  const activePlayers = getLudoActivePlayers(state);
  const myTokens = getLudoTokens(state.tokens, p);
  const die = state.die;

  let best = valid[0];
  let bestScore = -Infinity;

  for (const idx of valid) {
    const curr = myTokens[idx];
    const nextProg = curr === -1 ? 0 : curr + die;
    let score = nextProg;

    if (curr === -1) score += 45; // Bring token into play
    if (nextProg === 56) score += 120; // Reach goal
    if (nextProg > 50) score += 30; // Safe inside home lane

    const nextAbs = getLudoTrackIndex(p, nextProg);
    if (nextAbs !== null) {
      if (LUDO_SAFE_TRACK_INDICES.has(nextAbs)) {
        score += 15;
      } else {
        const canCapture = activePlayers.some(
          (opp) =>
            opp !== p &&
            getLudoTokens(state.tokens, opp).some(
              (ot) => getLudoTrackIndex(opp, ot) === nextAbs,
            ),
        );
        if (canCapture) score += 100; // Capture!
      }
    }
    score += Math.random() * 0.5;
    if (score > bestScore) {
      bestScore = score;
      best = idx;
    }
  }
  return best;
}
