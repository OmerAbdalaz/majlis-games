import * as THREE from 'three';
import type { PieceTheme } from '../types/games';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createWoodTexture(
  baseHex: string,
  grainHex: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = grainHex;
  for (let i = 0; i < 64; i++) {
    ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
    ctx.lineWidth = 1 + (i % 3) * 0.9;
    ctx.beginPath();
    const yBase = (i / 64) * size;
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= size; x += 24) {
      const wave = Math.sin(x * 0.03 + i * 0.7) * 3.5 + Math.cos(i * 1.1) * 2;
      ctx.lineTo(x, yBase + wave);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createFeltTexture(
  baseHex: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1200; i++) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.14,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface ThemeMaterials {
  boardFrame: THREE.MeshStandardMaterial;
  goldTrim: THREE.MeshStandardMaterial;
  squareLight: THREE.MeshStandardMaterial;
  squareDark: THREE.MeshStandardMaterial;
  felt: THREE.MeshStandardMaterial;
  p1Piece: THREE.MeshStandardMaterial;
  p1Accent: THREE.MeshStandardMaterial;
  p2Piece: THREE.MeshStandardMaterial;
  p2Accent: THREE.MeshStandardMaterial;
  rubyPiece: THREE.MeshStandardMaterial;
  rubyAccent: THREE.MeshStandardMaterial;
  highlightRing: THREE.MeshStandardMaterial;
  hintRing: THREE.MeshStandardMaterial;
  targetDot: THREE.MeshStandardMaterial;
  dangerRing: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
  dispose: () => void;
}

export function buildThemeMaterials(
  theme: PieceTheme,
  maxAnisotropy = 4,
): ThemeMaterials {
  const frameTex = createWoodTexture(theme.boardFrame, '#081811', maxAnisotropy);
  const lightTex = createWoodTexture(theme.squareLight, '#CBB896', maxAnisotropy);
  const darkTex = createWoodTexture(theme.squareDark, '#0B281B', maxAnisotropy);
  const feltTex = createFeltTexture(theme.boardFelt, maxAnisotropy);

  const isP1Metallic = theme.id === 'royal_gold' || theme.id === 'desert_brass';

  const boardFrame = new THREE.MeshStandardMaterial({
    map: frameTex,
    roughness: 0.48,
    metalness: 0.08,
  });

  const goldTrim = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.boardBorder),
    roughness: 0.24,
    metalness: 0.88,
  });

  const squareLight = new THREE.MeshStandardMaterial({
    map: lightTex,
    roughness: 0.56,
    metalness: 0.04,
  });

  const squareDark = new THREE.MeshStandardMaterial({
    map: darkTex,
    roughness: 0.52,
    metalness: 0.05,
  });

  const felt = new THREE.MeshStandardMaterial({
    map: feltTex,
    roughness: 0.9,
    metalness: 0.0,
  });

  const p1Piece = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.p1Fill),
    roughness: isP1Metallic ? 0.22 : 0.34,
    metalness: isP1Metallic ? 0.82 : 0.08,
  });

  const p1Accent = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.p1Accent),
    roughness: 0.18,
    metalness: isP1Metallic ? 0.9 : 0.25,
  });

  const p2Piece = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.p2Fill),
    roughness: 0.28,
    metalness: 0.24,
  });

  const p2Accent = new THREE.MeshStandardMaterial({
    color: new THREE.Color(theme.boardBorder),
    roughness: 0.24,
    metalness: 0.86,
  });

  const rubyPiece = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B43232'),
    roughness: 0.25,
    metalness: 0.15,
  });

  const rubyAccent = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F2D089'),
    roughness: 0.22,
    metalness: 0.82,
  });

  const highlightRing = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFE58A'),
    emissive: new THREE.Color('#D4AF37'),
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.7,
  });

  const hintRing = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6EE7B7'),
    emissive: new THREE.Color('#10B981'),
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.3,
  });

  const targetDot = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F6D365'),
    emissive: new THREE.Color('#D4AF37'),
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.5,
    transparent: true,
    opacity: 0.92,
  });

  const dangerRing = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F87171'),
    emissive: new THREE.Color('#DC2626'),
    emissiveIntensity: 0.75,
    roughness: 0.3,
    metalness: 0.2,
  });

  const textures = [frameTex, lightTex, darkTex, feltTex];

  const allMaterials = [
    boardFrame,
    goldTrim,
    squareLight,
    squareDark,
    felt,
    p1Piece,
    p1Accent,
    p2Piece,
    p2Accent,
    rubyPiece,
    rubyAccent,
    highlightRing,
    hintRing,
    targetDot,
    dangerRing,
  ];

  return {
    boardFrame,
    goldTrim,
    squareLight,
    squareDark,
    felt,
    p1Piece,
    p1Accent,
    p2Piece,
    p2Accent,
    rubyPiece,
    rubyAccent,
    highlightRing,
    hintRing,
    targetDot,
    dangerRing,
    textures,
    dispose: () => {
      for (const m of allMaterials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
