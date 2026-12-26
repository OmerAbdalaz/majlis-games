import type { GameId } from '../types/games';

export type SoundKey = 'move' | 'capture' | 'check' | 'victory' | 'defeat';

const SOUND_CACHE_NAME = 'majlis-sounds-v1';

// Primary 100% offline bundled MP3 assets + official Lichess open-source raw URL fallbacks
const SOUND_SOURCES: Record<SoundKey, { local: string; remote: string }> = {
  move: {
    local: '/assets/aistudio/Move_3dd52fa3.mp3',
    remote: 'https://raw.githubusercontent.com/lichess-org/lila/master/public/sound/standard/Move.mp3',
  },
  capture: {
    local: '/assets/aistudio/Capture_60c4c606.mp3',
    remote: 'https://raw.githubusercontent.com/lichess-org/lila/master/public/sound/standard/Capture.mp3',
  },
  check: {
    local: '/assets/sounds/Check.mp3',
    remote: 'https://raw.githubusercontent.com/lichess-org/lila/master/public/sound/piano/Check.mp3',
  },
  victory: {
    local: '/assets/sounds/Victory.mp3',
    remote: 'https://raw.githubusercontent.com/lichess-org/lila/master/public/sound/piano/Victory.mp3',
  },
  defeat: {
    local: '/assets/sounds/Defeat.mp3',
    remote: 'https://raw.githubusercontent.com/lichess-org/lila/master/public/sound/piano/Defeat.mp3',
  },
};

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = false;
let tauntMuted = false;
let preloadStarted = false;

const decodedBuffers = new Map<SoundKey, AudioBuffer>();
const pendingLoads = new Map<SoundKey, Promise<AudioBuffer | null>>();

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

function getCtx(): AudioContext | null {
  if (muted) return null;
  const ctx = ensureAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

async function fetchSoundBytes(key: SoundKey): Promise<ArrayBuffer | null> {
  const { local, remote } = SOUND_SOURCES[key];
  const hasCacheApi = typeof window !== 'undefined' && 'caches' in window;
  let cache: Cache | null = null;

  if (hasCacheApi) {
    try {
      cache = await window.caches.open(SOUND_CACHE_NAME);
      const cachedLocal = await cache.match(local);
      if (cachedLocal && cachedLocal.ok) {
        const bytes = await cachedLocal.arrayBuffer();
        if (bytes.byteLength > 256) return bytes;
      }
      const cachedRemote = await cache.match(remote);
      if (cachedRemote && cachedRemote.ok) {
        const bytes = await cachedRemote.arrayBuffer();
        if (bytes.byteLength > 256) return bytes;
      }
    } catch {
      // Cache API unavailable in restricted contexts — proceed to direct fetch
    }
  }

  for (const url of [local, remote]) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      if (cache) {
        cache.put(url, res.clone()).catch(() => {});
      }
      const bytes = await res.arrayBuffer();
      if (bytes.byteLength > 256) return bytes;
    } catch {
      // Offline or fetch blocked — try next source or Web Audio fallback
    }
  }

  return null;
}

function loadSoundBuffer(key: SoundKey): Promise<AudioBuffer | null> {
  const existing = decodedBuffers.get(key);
  if (existing) return Promise.resolve(existing);

  const inflight = pendingLoads.get(key);
  if (inflight) return inflight;

  const promise = (async () => {
    try {
      const bytes = await fetchSoundBytes(key);
      if (!bytes) return null;
      const ctx = ensureAudioContext();
      if (!ctx) return null;
      const decoded = await ctx.decodeAudioData(bytes.slice(0));
      decodedBuffers.set(key, decoded);
      return decoded;
    } catch {
      return null;
    } finally {
      pendingLoads.delete(key);
    }
  })();

  pendingLoads.set(key, promise);
  return promise;
}

/**
 * Preloads & caches all 5 real MP3 sound effects via Cache API + decoded Web Audio buffers
 * so playback is instant and 100% offline-ready across all 7 games.
 */
export function preloadGameSounds(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;
  (Object.keys(SOUND_SOURCES) as SoundKey[]).forEach((key) => {
    void loadSoundBuffer(key);
  });
}

/**
 * Plays a decoded real MP3 sound instantly via Web Audio API.
 * Returns false if not yet decoded so the caller triggers the acoustic Web Audio fallback.
 */
function playSample(key: SoundKey, volume = 0.92, playbackRate = 1): boolean {
  const ctx = getCtx();
  if (!ctx) return true; // Muted: treat as handled (play nothing, no fallback)
  const buffer = decodedBuffers.get(key);
  if (!buffer) {
    // Trigger lazy load for future plays while fallback covers this one immediately
    void loadSoundBuffer(key);
    return false;
  }
  try {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = playbackRate;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
    return true;
  } catch {
    return false;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 0.25);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buf;
  return buf;
}

function vibrate(pattern: number | number[]): void {
  if (muted) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore on unsupported devices
    }
  }
}

export function setSoundMuted(value: boolean): void {
  muted = value;
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setTauntMuted(value: boolean): void {
  tauntMuted = value;
}

export function isTauntMuted(): boolean {
  return tauntMuted;
}

/**
 * Acoustic wood-on-marble / wood-on-wood physical impact synthesizer.
 * Zero electronic ringing: ultra-fast pitch-dropped low resonance + lowpass-filtered noise burst.
 */
function playAcousticWood(options: {
  pitchStart: number;
  pitchEnd: number;
  pitchDropSec: number;
  bodyVol: number;
  bodyDecay: number;
  noiseCutoffHz: number;
  noiseVol: number;
  noiseDecay: number;
  useTriangle?: boolean;
  delay?: number;
  jitter?: number;
}): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + (options.delay ?? 0);
    const j = options.jitter ? 1 + (Math.random() * 2 - 1) * options.jitter : 1;

    // 1. Ultra-fast pitch-dropped woody sub-body (e.g. 160Hz -> 45Hz in 45ms)
    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(options.pitchStart * j, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(
      Math.max(32, options.pitchEnd * j),
      now + options.pitchDropSec,
    );

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(options.bodyVol, now + 0.0018);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + options.bodyDecay);

    // Warm lowpass wraps the body so zero harsh harmonics leak through
    const bodyLP = ctx.createBiquadFilter();
    bodyLP.type = 'lowpass';
    bodyLP.frequency.setValueAtTime(Math.max(280, options.noiseCutoffHz * 0.95), now);
    bodyLP.Q.setValueAtTime(0.6, now);

    bodyOsc.connect(bodyLP);
    bodyLP.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + options.bodyDecay + 0.015);

    // Optional soft triangle warmth slightly lower than fundamental for heavy solid-wood mass
    if (options.useTriangle) {
      const triOsc = ctx.createOscillator();
      triOsc.type = 'triangle';
      triOsc.frequency.setValueAtTime(options.pitchStart * 0.84 * j, now);
      triOsc.frequency.exponentialRampToValueAtTime(
        Math.max(35, options.pitchEnd * 0.9 * j),
        now + options.pitchDropSec * 0.85,
      );

      const triGain = ctx.createGain();
      triGain.gain.setValueAtTime(0.0001, now);
      triGain.gain.linearRampToValueAtTime(options.bodyVol * 0.36, now + 0.002);
      triGain.gain.exponentialRampToValueAtTime(0.0001, now + options.bodyDecay * 0.78);

      const triLP = ctx.createBiquadFilter();
      triLP.type = 'lowpass';
      triLP.frequency.setValueAtTime(Math.min(480, options.noiseCutoffHz), now);
      triLP.Q.setValueAtTime(0.5, now);

      triOsc.connect(triLP);
      triLP.connect(triGain);
      triGain.connect(ctx.destination);

      triOsc.start(now);
      triOsc.stop(now + options.bodyDecay + 0.01);
    }

    // 2. Lowpass-filtered noise impulse mimicking physical surface contact (wood hitting marble/wood)
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const offset = Math.random() * 0.08;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(options.noiseCutoffHz * j, now);
    lp.frequency.exponentialRampToValueAtTime(
      Math.max(120, options.noiseCutoffHz * 0.35),
      now + options.noiseDecay,
    );
    lp.Q.setValueAtTime(0.7, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(options.noiseVol, now + 0.0012);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + options.noiseDecay);

    noise.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now, offset);
    noise.stop(now + options.noiseDecay + 0.012);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

/**
 * Short filtered stone/cowrie click for heritage games (Seega, Safarjat, Kalb Tafar).
 */
function playStoneClick(
  filterFreq: number,
  bodyFreq: number,
  endBodyFreq: number,
  volume = 0.16,
  duration = 0.06,
  delay = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(filterFreq, now);
    bp.Q.setValueAtTime(2.6, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(volume, now + 0.002);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.032);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(bodyFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(45, endBodyFreq), now + duration);

    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.0001, now);
    bGain.gain.linearRampToValueAtTime(volume * 0.65, now + 0.003);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(bGain);
    bGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  } catch {
    // Ignore errors
  }
}

/**
 * Warm acoustic felt-piano / rosewood marimba bar note.
 * Uses pure sine fundamental + rapidly decaying wooden harmonic overtone through a closing lowpass filter.
 */
function playMarimbaNote(freq: number, volume: number, duration: number, delay = 0): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(1350, freq * 3.1), now);
    lp.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.15), now + duration);
    lp.Q.setValueAtTime(0.55, now);
    lp.connect(ctx.destination);

    // Warm wooden bar fundamental
    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, now);
    const fGain = ctx.createGain();
    fGain.gain.setValueAtTime(0.0001, now);
    fGain.gain.linearRampToValueAtTime(volume, now + 0.01);
    fGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    fund.connect(fGain);
    fGain.connect(lp);
    fund.start(now);
    fund.stop(now + duration + 0.03);

    // Soft octave body (felt-piano warmth)
    const oct = ctx.createOscillator();
    oct.type = 'triangle';
    oct.frequency.setValueAtTime(freq * 2, now);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.0001, now);
    oGain.gain.linearRampToValueAtTime(volume * 0.14, now + 0.006);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.34);
    oct.connect(oGain);
    oGain.connect(lp);
    oct.start(now);
    oct.stop(now + duration * 0.38 + 0.02);

    // Subtle soft mallet knock transient at attack
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const mLP = ctx.createBiquadFilter();
    mLP.type = 'lowpass';
    mLP.frequency.setValueAtTime(Math.min(720, freq * 1.6), now);
    const mGain = ctx.createGain();
    mGain.gain.setValueAtTime(0.0001, now);
    mGain.gain.linearRampToValueAtTime(volume * 0.16, now + 0.002);
    mGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
    noise.connect(mLP);
    mLP.connect(mGain);
    mGain.connect(ctx.destination);
    noise.start(now, Math.random() * 0.05);
    noise.stop(now + 0.025);
  } catch {
    // Ignore errors
  }
}

export const sfx = {
  /** Unified Move.mp3 at soft volume for menu & control button clicks */
  tap: () => {
    if (!playSample('move', 0.44, 1.05)) {
      playAcousticWood({
        pitchStart: 190,
        pitchEnd: 74,
        pitchDropSec: 0.026,
        bodyVol: 0.12,
        bodyDecay: 0.036,
        noiseCutoffHz: 620,
        noiseVol: 0.11,
        noiseDecay: 0.02,
        jitter: 0.04,
      });
    }
    vibrate(6);
  },

  /** Real Lichess Move.mp3 with instant acoustic wood-on-marble fallback */
  moveWood: () => {
    if (!playSample('move', 0.95)) {
      playAcousticWood({
        pitchStart: 160,
        pitchEnd: 45,
        pitchDropSec: 0.045,
        bodyVol: 0.56,
        bodyDecay: 0.072,
        noiseCutoffHz: 400,
        noiseVol: 0.42,
        noiseDecay: 0.032,
        useTriangle: true,
        jitter: 0.045,
      });
    }
    vibrate(14);
  },

  /** Unified Move.mp3 for stones & tiles (Seega, Safarjat, Kalb Tafar) */
  moveStone: () => {
    if (!playSample('move', 0.95)) {
      playStoneClick(1900, 420, 210, 0.16, 0.06);
    }
    vibrate(15);
  },

  /** Unified Move.mp3 across all 7 games (Chess, Seega, Safarjat, Kalb Tafar, Dama, Ludo, Connect 4) */
  moveForGame: (_gameId: GameId) => {
    if (!playSample('move', 0.95)) {
      playAcousticWood({
        pitchStart: 160,
        pitchEnd: 45,
        pitchDropSec: 0.045,
        bodyVol: 0.56,
        bodyDecay: 0.072,
        noiseCutoffHz: 400,
        noiseVol: 0.42,
        noiseDecay: 0.032,
        useTriangle: true,
        jitter: 0.045,
      });
    }
    vibrate(14);
  },

  /** Real Lichess Capture.mp3 across all 7 games (Chess, Seega, Dama, Kalb Tafar, Ludo) */
  capture: () => {
    if (!playSample('capture', 0.98)) {
      playAcousticWood({
        pitchStart: 240,
        pitchEnd: 60,
        pitchDropSec: 0.04,
        bodyVol: 0.58,
        bodyDecay: 0.066,
        noiseCutoffHz: 900,
        noiseVol: 0.52,
        noiseDecay: 0.03,
        useTriangle: true,
        delay: 0,
        jitter: 0.03,
      });
      playAcousticWood({
        pitchStart: 275,
        pitchEnd: 72,
        pitchDropSec: 0.032,
        bodyVol: 0.38,
        bodyDecay: 0.052,
        noiseCutoffHz: 1080,
        noiseVol: 0.34,
        noiseDecay: 0.024,
        delay: 0.048,
        jitter: 0.04,
      });
    }
    vibrate([26, 22, 18]);
  },

  /** Castling uses unified Move.mp3 as requested */
  castle: () => {
    if (!playSample('move', 0.95)) {
      playAcousticWood({
        pitchStart: 155,
        pitchEnd: 44,
        pitchDropSec: 0.046,
        bodyVol: 0.54,
        bodyDecay: 0.072,
        noiseCutoffHz: 390,
        noiseVol: 0.4,
        noiseDecay: 0.032,
        useTriangle: true,
        delay: 0,
        jitter: 0.03,
      });
      playAcousticWood({
        pitchStart: 185,
        pitchEnd: 52,
        pitchDropSec: 0.042,
        bodyVol: 0.5,
        bodyDecay: 0.068,
        noiseCutoffHz: 480,
        noiseVol: 0.38,
        noiseDecay: 0.028,
        useTriangle: true,
        delay: 0.105,
        jitter: 0.03,
      });
    }
    vibrate([16, 34, 16]);
  },

  /** Gentle warm marimba double-note for Hint */
  hint: () => {
    playMarimbaNote(392.0, 0.12, 0.34, 0);
    playMarimbaNote(523.25, 0.13, 0.46, 0.09);
    vibrate(10);
  },

  /** Soft Move.mp3 tap for Undo */
  undo: () => {
    if (!playSample('move', 0.58, 0.92)) {
      playAcousticWood({
        pitchStart: 140,
        pitchEnd: 52,
        pitchDropSec: 0.038,
        bodyVol: 0.3,
        bodyDecay: 0.056,
        noiseCutoffHz: 340,
        noiseVol: 0.22,
        noiseDecay: 0.026,
        jitter: 0.03,
      });
    }
    vibrate(8);
  },

  /** Unified Move.mp3 for dice roll / card throw */
  dice: () => {
    if (!playSample('move', 0.85, 1.08)) {
      for (let i = 0; i < 4; i++) {
        playAcousticWood({
          pitchStart: 210 + i * 28,
          pitchEnd: 78,
          pitchDropSec: 0.028,
          bodyVol: 0.26,
          bodyDecay: 0.045,
          noiseCutoffHz: 780 + i * 110,
          noiseVol: 0.2,
          noiseDecay: 0.022,
          delay: i * 0.058,
          jitter: 0.06,
        });
      }
    }
    vibrate([14, 24, 14, 24, 18]);
  },

  coin: () => {
    playMarimbaNote(523.25, 0.13, 0.28, 0);
    playMarimbaNote(659.25, 0.14, 0.42, 0.08);
    vibrate([14, 20, 14]);
  },

  /** Real Lichess Victory.mp3 across all 7 games with soft marimba fallback */
  win: () => {
    if (!playSample('victory', 0.92)) {
      playMarimbaNote(130.81, 0.14, 1.35, 0);
      playMarimbaNote(261.63, 0.18, 0.85, 0.02);
      playMarimbaNote(329.63, 0.17, 0.85, 0.14);
      playMarimbaNote(392.0, 0.18, 0.95, 0.26);
      playMarimbaNote(523.25, 0.22, 1.35, 0.38);
      playMarimbaNote(392.0, 0.12, 1.1, 0.4);
    }
    vibrate([32, 28, 48, 28, 80]);
  },

  /** Real Lichess Defeat.mp3 across all 7 games with calm minor marimba fallback */
  lose: () => {
    if (!playSample('defeat', 0.9)) {
      playMarimbaNote(293.66, 0.16, 0.65, 0);
      playMarimbaNote(220.0, 0.16, 0.72, 0.22);
      playMarimbaNote(174.61, 0.17, 0.85, 0.44);
      playMarimbaNote(146.83, 0.19, 1.25, 0.64);
    }
    vibrate([36, 40, 36]);
  },

  /** Defeat.mp3 on Draw as requested (Victory on win, Defeat on loss or draw) */
  draw: () => {
    if (!playSample('defeat', 0.82)) {
      playMarimbaNote(196.0, 0.16, 0.65, 0);
      playMarimbaNote(293.66, 0.16, 0.95, 0.22);
      playMarimbaNote(392.0, 0.14, 1.05, 0.25);
    }
    vibrate([18, 20]);
  },

  /**
   * 100% Offline Web Audio Ta'rasa interactive effects (zero robotic TTS):
   * - clap: warm enthusiastic applause cascade
   * - drums: punchy Sudanese challenge drum cadence
   * - laugh: playful bouncy marimba chuckle melody
   * - bell: bright crisp light alert bell
   */
  taunt: (phrase?: string) => {
    if (muted || tauntMuted) return;
    const ctx = getCtx();
    if (!ctx) return;

    const p = (phrase ?? '').trim();
    let kind: 'clap' | 'drums' | 'laugh' | 'bell';
    if (/نظيف|أكلناك|عاين|عظمة|برافو|سلمت|يا سلام/.test(p)) {
      kind = 'clap';
    } else if (/خسارة|أصعب|يومك|شغل|تحدي/.test(p)) {
      kind = 'drums';
    } else if (/حركة دي|اتجمدت|نِمْتَ|شنو|على مهلك|ضحك/.test(p)) {
      kind = 'laugh';
    } else if (/تنوم|يا ساتر|الوقت|حرك|تفكر/.test(p)) {
      kind = 'bell';
    } else {
      const cycle: ('clap' | 'drums' | 'laugh' | 'bell')[] = ['drums', 'clap', 'laugh', 'bell'];
      kind = cycle[Math.floor(Date.now() / 320) % cycle.length];
    }

    if (kind === 'clap') {
      // Warm enthusiastic applause cascade (5 staggered palm claps + bright cheer chime)
      [0, 0.08, 0.16, 0.24, 0.33].forEach((offset, idx) => {
        try {
          const now = ctx.currentTime + offset;
          const src = ctx.createBufferSource();
          src.buffer = getNoiseBuffer(ctx);
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(1350 + (idx % 3) * 260, now);
          bp.Q.setValueAtTime(1.25, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.3 - idx * 0.025, now + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);
          src.connect(bp);
          bp.connect(g);
          g.connect(ctx.destination);
          src.start(now);
          src.stop(now + 0.085);
        } catch {
          // Ignore audio errors
        }
      });
      playMarimbaNote(523.25, 0.1, 0.18, 0.05);
      playMarimbaNote(659.25, 0.12, 0.24, 0.16);
      vibrate([16, 22, 16, 22, 18]);
    } else if (kind === 'drums') {
      // Energetic 3-beat challenge drum cadence (low tom + crisp snare rim + heavy strike)
      const beats = [
        { delay: 0, start: 165, end: 52, vol: 0.44 },
        { delay: 0.11, start: 230, end: 86, vol: 0.34 },
        { delay: 0.22, start: 145, end: 46, vol: 0.48 },
        { delay: 0.35, start: 260, end: 95, vol: 0.36 },
      ];
      beats.forEach((b) => {
        playAcousticWood({
          pitchStart: b.start,
          pitchEnd: b.end,
          pitchDropSec: 0.048,
          bodyVol: b.vol,
          bodyDecay: 0.11,
          noiseCutoffHz: 1150,
          noiseVol: 0.28,
          noiseDecay: 0.032,
          useTriangle: true,
          delay: b.delay,
        });
      });
      vibrate([26, 30, 22, 30, 34]);
    } else if (kind === 'laugh') {
      // Playful bouncy comedic chuckle motif
      [493.88, 659.25, 587.33, 783.99, 659.25, 880.0].forEach((freq, idx) => {
        playMarimbaNote(freq, 0.15, 0.12, idx * 0.068);
      });
      vibrate([14, 18, 14, 18, 14]);
    } else {
      // Light bright alert bell double chime
      [0, 0.14].forEach((offset, idx) => {
        try {
          const now = ctx.currentTime + offset;
          const baseFreq = idx === 0 ? 880 : 1046.5;
          [1, 1.5, 2.02].forEach((ratio, harmIdx) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(baseFreq * ratio, now);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.16 / (harmIdx + 1), now + 0.008);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.36);
          });
        } catch {
          // Ignore audio errors
        }
      });
      vibrate([18, 28, 20]);
    }
  },

  /** Soft muted low wooden warning tick for final seconds */
  tickUrgent: () => {
    playAcousticWood({
      pitchStart: 220,
      pitchEnd: 88,
      pitchDropSec: 0.025,
      bodyVol: 0.14,
      bodyDecay: 0.032,
      noiseCutoffHz: 520,
      noiseVol: 0.12,
      noiseDecay: 0.018,
    });
    vibrate(8);
  },

  /** Real Lichess Check.mp3 alert on Check (كش ملك) with warm deep gong fallback */
  check: () => {
    if (!playSample('check', 0.95)) {
      const ctx = getCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(920, now);
        lp.frequency.exponentialRampToValueAtTime(340, now + 1.15);
        lp.Q.setValueAtTime(0.7, now);
        lp.connect(ctx.destination);

        const partials: Array<[number, number, number]> = [
          [146.83, 0.22, 1.35],
          [220.0, 0.15, 1.15],
          [293.66, 0.11, 0.95],
          [440.0, 0.055, 0.65],
        ];
        partials.forEach(([freq, vol, dur]) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + dur);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(vol, now + 0.018);
          g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          osc.connect(g);
          g.connect(lp);
          osc.start(now);
          osc.stop(now + dur + 0.04);
        });
      } catch {
        // Ignore audio errors
      }
    }
    vibrate([32, 30, 48]);
  },
};
