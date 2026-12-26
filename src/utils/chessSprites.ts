import { useEffect, useState } from 'react';
import type { PieceType } from '../games/chess';

export type ChessSpriteKey =
  | 'wK'
  | 'wQ'
  | 'wR'
  | 'wB'
  | 'wN'
  | 'wP'
  | 'bK'
  | 'bQ'
  | 'bR'
  | 'bB'
  | 'bN'
  | 'bP';

// 100% local offline asset paths bundled with the project (all 12 on #00FF00 green screen)
export const CHESS_SPRITE_SOURCES: Record<ChessSpriteKey, string> = {
  wK: '/assets/aistudio/wK_76e11051.jpg',
  wQ: '/assets/aistudio/wQ_6f598fcf.jpg',
  wR: '/assets/aistudio/wR_32d866fc.jpg',
  wB: '/assets/aistudio/wB_78ad18e2.jpg',
  wN: '/assets/aistudio/wN_7ad7f713.jpg',
  wP: '/assets/aistudio/wP_5855bdfe.jpg',
  bK: '/assets/aistudio/bK_5a1e3664.jpg',
  bQ: '/assets/aistudio/bQ_271c48da.jpg',
  bR: '/assets/aistudio/bR_2eb0f351.jpg',
  bB: '/assets/aistudio/bB_b580af87.jpg',
  bN: '/assets/aistudio/bN_33d9404b.jpg',
  bP: '/assets/aistudio/bP_7c870022.jpg',
};

export function getChessSpriteKey(type: PieceType, isWhite: boolean): ChessSpriteKey {
  const prefix = isWhite ? 'w' : 'b';
  const upper = type.toUpperCase() as 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
  return `${prefix}${upper}` as ChessSpriteKey;
}

const spriteCache = new Map<ChessSpriteKey, string>();
const spritePromises = new Map<ChessSpriteKey, Promise<string>>();
let preloadStarted = false;

const MAX_WORK_DIM = 512;

/**
 * Loads a local image into an HTMLImageElement.
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Detects the inner green-screen rectangle inside an image.
 * Cleanly crops out dark letterbox / phone UI bars (e.g. wN and bP screenshots with black top/bottom bars).
 */
function detectGreenCropBounds(img: HTMLImageElement): {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
} {
  const probeW = Math.min(240, img.naturalWidth);
  const probeH = Math.min(540, Math.round((img.naturalHeight / img.naturalWidth) * probeW));
  const probe = document.createElement('canvas');
  probe.width = probeW;
  probe.height = probeH;
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight };
  }
  ctx.drawImage(img, 0, 0, probeW, probeH);
  const { data } = ctx.getImageData(0, 0, probeW, probeH);

  const isGreenPx = (x: number, y: number): boolean => {
    const i = (y * probeW + x) * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    return g > 135 && g - r > 52 && g - b > 52;
  };

  let topRow = -1;
  let bottomRow = -1;
  for (let y = 0; y < probeH; y++) {
    let greenHits = 0;
    // Sample left and right vertical edge bands so centered icons (e.g. save toast) never fool detection
    for (let x = 2; x < Math.min(18, probeW); x++) {
      if (isGreenPx(x, y)) greenHits++;
    }
    for (let x = Math.max(0, probeW - 18); x < probeW - 2; x++) {
      if (isGreenPx(x, y)) greenHits++;
    }
    if (greenHits >= 16) {
      if (topRow === -1) topRow = y;
      bottomRow = y;
    }
  }

  if (topRow === -1 || bottomRow - topRow < probeH * 0.25) {
    return { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight };
  }

  // Inset by 4px when cropped from black UI bars so zero dark seam line leaks through
  const safeTop = Math.min(bottomRow, topRow + (topRow > 3 ? 4 : 0));
  const safeBottom = Math.max(safeTop + 1, bottomRow - (bottomRow < probeH - 4 ? 4 : 0));

  let leftCol = -1;
  let rightCol = -1;
  for (let x = 0; x < probeW; x++) {
    let greenHits = 0;
    for (let y = safeTop; y <= safeBottom; y += Math.max(1, Math.floor((safeBottom - safeTop) / 24))) {
      if (isGreenPx(x, y)) greenHits++;
    }
    if (greenHits >= 8) {
      if (leftCol === -1) leftCol = x;
      rightCol = x;
    }
  }

  const safeLeft = leftCol === -1 ? 0 : leftCol;
  const safeRight = rightCol === -1 ? probeW - 1 : rightCol;

  const scaleX = img.naturalWidth / probeW;
  const scaleY = img.naturalHeight / probeH;

  return {
    sx: Math.floor(safeLeft * scaleX),
    sy: Math.floor(safeTop * scaleY),
    sw: Math.max(1, Math.floor((safeRight - safeLeft + 1) * scaleX)),
    sh: Math.max(1, Math.floor((safeBottom - safeTop + 1) * scaleY)),
  };
}

/**
 * Crisp binary alpha chroma-key removal for #00FF00 green screen:
 * - Every green pixel -> Alpha = 0
 * - Every non-green piece pixel -> Solid Alpha = 255 (ZERO blurry semi-transparent halo)
 * - Clean green despill on outer rims so warm ivory & cool slate-blue edges stay razor-sharp
 */
function removeGreenBackground(data: Uint8ClampedArray, w: number, h: number): void {
  const total = w * h;
  const GREEN_THRESHOLD = 30;

  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const maxRB = r > b ? r : b;
    const minRB = r < b ? r : b;
    const greenExcess = g - maxRB;

    if (greenExcess >= GREEN_THRESHOLD && g >= 68) {
      data[idx + 3] = 0;
      continue;
    }

    // Solid opaque pixel with clean green spill suppression (zero blur!)
    if (greenExcess > 0) {
      data[idx + 1] = Math.min(g, Math.round(maxRB * 0.94 + minRB * 0.06));
    }
    data[idx + 3] = 255;
  }

  // Two-pass crisp binary edge cleanup: drop any stray 1px green-leaning border pixel while keeping rest solid 255
  for (let pass = 0; pass < 2; pass++) {
    const alphaCopy = new Uint8Array(total);
    for (let i = 0; i < total; i++) alphaCopy[i] = data[i * 4 + 3];

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        if (alphaCopy[p] === 0) continue;

        const touchesBg =
          alphaCopy[p - 1] === 0 ||
          alphaCopy[p + 1] === 0 ||
          alphaCopy[p - w] === 0 ||
          alphaCopy[p + w] === 0;
        if (!touchesBg) continue;

        const idx = p * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const maxRB = r > b ? r : b;
        const minRB = r < b ? r : b;
        const greenExcess = g - maxRB;

        if (pass === 0 && greenExcess > 8) {
          data[idx + 3] = 0;
        } else {
          if (g > maxRB) {
            data[idx + 1] = Math.round(maxRB * 0.92 + minRB * 0.08);
          }
          data[idx + 3] = 255;
        }
      }
    }
  }
}

/**
 * Finds the tight bounding box of opaque piece pixels and renders them onto a clean
 * transparent padded canvas so every chess piece aligns and scales uniformly.
 */
function trimTransparentCanvas(source: HTMLCanvasElement): string {
  const w = source.width;
  const h = source.height;
  const ctx = source.getContext('2d', { willReadFrequently: true });
  if (!ctx) return source.toDataURL('image/png');

  const { data } = ctx.getImageData(0, 0, w, h);

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    let rowHits = 0;
    let rowMinX = w;
    let rowMaxX = -1;
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 36) {
        rowHits++;
        if (x < rowMinX) rowMinX = x;
        if (x > rowMaxX) rowMaxX = x;
      }
    }
    // Ignore isolated single-pixel noise specks
    if (rowHits >= 2) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (rowMinX < minX) minX = rowMinX;
      if (rowMaxX > maxX) maxX = rowMaxX;
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return source.toDataURL('image/png');
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const pad = Math.max(4, Math.round(Math.max(cropW, cropH) * 0.035));

  const out = document.createElement('canvas');
  out.width = cropW + pad * 2;
  out.height = cropH + pad * 2;
  const outCtx = out.getContext('2d');
  if (!outCtx) return source.toDataURL('image/png');

  outCtx.drawImage(source, minX, minY, cropW, cropH, pad, pad, cropW, cropH);
  return out.toDataURL('image/png');
}

/**
 * Processes one chess piece image through HTML5 Canvas:
 * - Auto-crops dark screenshot UI bars on both white and black green-screen images
 * - Keys out #00FF00 green chroma background with smooth edge feathering & despill
 * - Tightly trims transparent margins and returns a cached PNG data URL
 */
function processChessSprite(key: ChessSpriteKey): Promise<string> {
  const cached = spriteCache.get(key);
  if (cached) return Promise.resolve(cached);

  const existing = spritePromises.get(key);
  if (existing) return existing;

  const src = CHESS_SPRITE_SOURCES[key];

  const promise = loadImage(src)
    .then((img) => {
      const crop = detectGreenCropBounds(img);

      const scale = Math.min(1, MAX_WORK_DIM / Math.max(crop.sw, crop.sh));
      const workW = Math.max(32, Math.round(crop.sw * scale));
      const workH = Math.max(32, Math.round(crop.sh * scale));

      const canvas = document.createElement('canvas');
      canvas.width = workW;
      canvas.height = workH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return src;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, workW, workH);

      const imageData = ctx.getImageData(0, 0, workW, workH);
      removeGreenBackground(imageData.data, workW, workH);
      ctx.putImageData(imageData, 0, 0);

      const dataUrl = trimTransparentCanvas(canvas);
      spriteCache.set(key, dataUrl);
      return dataUrl;
    })
    .catch((err) => {
      spritePromises.delete(key);
      throw err;
    });

  spritePromises.set(key, promise);
  return promise;
}

/**
 * Starts background processing of all 12 chess piece sprites in parallel once per session.
 */
export function preloadChessSprites(): void {
  if (preloadStarted || typeof document === 'undefined') return;
  preloadStarted = true;
  (Object.keys(CHESS_SPRITE_SOURCES) as ChessSpriteKey[]).forEach((key) => {
    void processChessSprite(key).catch(() => {
      // Fallback SVG remains visible if any local image fails to load
    });
  });
}

/**
 * React hook returning the transparent Canvas-processed PNG data URL for a chess piece.
 */
export function useChessSprite(type: PieceType, isWhite: boolean): string | null {
  const key = getChessSpriteKey(type, isWhite);
  const [url, setUrl] = useState<string | null>(() => spriteCache.get(key) ?? null);

  useEffect(() => {
    const cached = spriteCache.get(key);
    if (cached) {
      setUrl(cached);
      return;
    }
    let active = true;
    processChessSprite(key)
      .then((result) => {
        if (active) setUrl(result);
      })
      .catch(() => {
        if (active) setUrl(null);
      });
    return () => {
      active = false;
    };
  }, [key]);

  return url;
}
