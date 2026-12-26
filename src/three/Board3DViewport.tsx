import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Dices } from 'lucide-react';
import type { GameId, PieceTheme, PlayerNum } from '../types/games';
import {
  buildThemeMaterials,
  createContactShadowTexture,
  detectSoftwareWebGL,
  type ThemeMaterials,
} from './materials';
import {
  buildChessPiece3D,
  buildCowriePebble3D,
  buildDamaDisc3D,
  buildDie3D,
  buildLudoPawn3D,
  createSharedPieceGeos,
  type SharedPieceGeos,
} from './pieceMeshes';
import {
  getChessMovesFrom,
  type ChessMove,
  type ChessState,
  type PieceType,
} from '../games/chess';
import {
  getCheckerOwner,
  getCheckersValidMoves,
  isCheckerKing,
  type CheckersMove,
  type CheckersState,
} from '../games/checkers';
import { getSeegaValidMoves, type SeegaMove, type SeegaState } from '../games/seega';
import {
  getSafarjatValidMoves,
  type SafarjatMove,
  type SafarjatState,
} from '../games/safarjat';
import { getKalbValidMoves, type KalbMove, type KalbTafarState } from '../games/kalbTafar';
import {
  getLudoValidTokens,
  getTokenCoord,
  LUDO_BASE_SLOTS,
  LUDO_HOME_PATH,
  LUDO_SAFE_TRACK_INDICES,
  LUDO_TRACK,
  type LudoState,
} from '../games/ludo';
import { C4_COLS, C4_ROWS, type Connect4State } from '../games/connect4';

interface Board3DViewportProps {
  gameId: GameId;
  state: unknown;
  theme: PieceTheme;
  disabled: boolean;
  hint: unknown;
  flipped?: boolean;
  onAction: (action: unknown) => void;
  onLudoRoll: () => void;
}

interface HitPayload {
  kind: 'cell' | 'node' | 'col' | 'ludo_token' | 'ludo_die';
  r?: number;
  c?: number;
  idx?: number;
  col?: number;
  tokenIdx?: number;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();

function disposeTransientBoardObjects(
  root: THREE.Group,
  geos: SharedPieceGeos,
  mats: ThemeMaterials | null,
) {
  const sharedGeos = new Set<THREE.BufferGeometry>(
    Object.values(geos).filter((v): v is THREE.BufferGeometry => v instanceof THREE.BufferGeometry),
  );
  const sharedMats = new Set<THREE.Material>(
    mats
      ? Object.values(mats).filter((v): v is THREE.Material => v instanceof THREE.Material)
      : [],
  );
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry && !sharedGeos.has(mesh.geometry) && !disposedGeos.has(mesh.geometry)) {
      disposedGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const matList = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of matList) {
      if (m && !sharedMats.has(m) && !disposedMats.has(m)) {
        disposedMats.add(m);
        m.dispose();
      }
    }
  });
}

function addBoardBasePlinth(
  group: THREE.Group,
  width: number,
  depth: number,
  height: number,
  mats: ThemeMaterials,
  shadowTex: THREE.Texture,
) {
  // Soft radial contact shadow beneath plinth
  const shadowGeo = new THREE.PlaneGeometry(width + 3.2, depth + 3.2);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = -height - 0.02;
  group.add(shadowPlane);

  // Carved wood plinth base
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.85, height, depth + 0.85),
    mats.boardFrame,
  );
  plinth.position.y = -height / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // Antique gold mitered perimeter trim rails
  const railH = 0.14;
  const railT = 0.12;
  const north = new THREE.Mesh(new THREE.BoxGeometry(width + 1.0, railH, railT), mats.goldTrim);
  north.position.set(0, -0.02, -(depth + 0.85) / 2);
  const south = north.clone();
  south.position.z = (depth + 0.85) / 2;
  const east = new THREE.Mesh(new THREE.BoxGeometry(railT, railH, depth + 1.0), mats.goldTrim);
  east.position.set((width + 0.85) / 2, -0.02, 0);
  const west = east.clone();
  west.position.x = -(width + 0.85) / 2;
  for (const r of [north, south, east, west]) {
    r.castShadow = true;
    r.receiveShadow = true;
    group.add(r);
  }
}

export function Board3DViewport({
  gameId,
  state,
  theme,
  disabled,
  hint,
  flipped = false,
  onAction,
  onLudoRoll,
}: Board3DViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<{ r?: number; c?: number; idx?: number } | null>(null);
  const [pendingPromo, setPendingPromo] = useState<ChessMove | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs for persistent Three.js objects
  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    boardRoot: THREE.Group;
    clickables: THREE.Object3D[];
    geos: SharedPieceGeos;
    shadowTex: THREE.Texture;
    mats: ThemeMaterials | null;
    matsThemeId: string;
    requestRender: () => void;
    lastGameId: GameId | '';
  } | null>(null);

  // Keep latest props in ref for raycaster callbacks
  const propsRef = useRef({
    gameId,
    state,
    disabled,
    selected,
    flipped,
    onAction,
    onLudoRoll,
  });
  propsRef.current = { gameId, state, disabled, selected, flipped, onAction, onLudoRoll };

  // Reset local selection when game or turn changes
  const turn = (state as { turn?: PlayerNum })?.turn ?? 1;
  const phase = (state as { phase?: string })?.phase;
  const chainFrom = (state as { chainFrom?: [number, number] | null })?.chainFrom;

  useEffect(() => {
    if ((gameId === 'seega' || gameId === 'dama' || gameId === 'kalb_tafar') && chainFrom) {
      setSelected({ r: chainFrom[0], c: chainFrom[1] });
    } else {
      setSelected(null);
    }
  }, [gameId, turn, phase, chainFrom]);

  // Mount Three.js WebGL renderer ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    const w = Math.max(10, container.clientWidth);
    const h = Math.max(10, container.clientHeight);
    renderer.setSize(w, h, false);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#071F16');
    scene.fog = new THREE.Fog('#071F16', 18, 38);

    // Mandatory Studio Environment reflections (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.2, 80);
    camera.position.set(0, 10.5, 9.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 6.2;
    controls.maxDistance = 20;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.target.set(0, 0, 0);
    controls.update();

    // 3-point warm/cool Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xcde6df, 0x261a0e, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1cf, 2.15);
    keyLight.position.set(7.5, 13.5, 8.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 32;
    keyLight.shadow.camera.left = -7.5;
    keyLight.shadow.camera.right = 7.5;
    keyLight.shadow.camera.top = 7.5;
    keyLight.shadow.camera.bottom = -7.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4af37, 0.65);
    rimLight.position.set(-7, 6, -8);
    scene.add(rimLight);

    const boardRoot = new THREE.Group();
    scene.add(boardRoot);

    const geos = createSharedPieceGeos();
    const shadowTex = createContactShadowTexture();

    // On-demand render scheduler (with software WebGL pacing)
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    controls.addEventListener('change', requestRender);

    const ctx = {
      renderer,
      scene,
      camera,
      controls,
      boardRoot,
      clickables: [] as THREE.Object3D[],
      geos,
      shadowTex,
      mats: null as ThemeMaterials | null,
      matsThemeId: '',
      requestRender,
      lastGameId: '' as GameId | '',
    };
    sceneRef.current = ctx;

    // Handle pointer tap vs drag orbit cleanly
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 9) return; // User orbited camera, ignore tap

      const p = propsRef.current;
      if (p.disabled) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(ctx.clickables, false);
      if (hits.length === 0) return;

      const payload = hits[0].object.userData as HitPayload;
      handleTapPayload(payload);
    };

    const handleTapPayload = (hit: HitPayload) => {
      const p = propsRef.current;
      if (p.disabled) return;

      if (p.gameId === 'chess' && hit.kind === 'cell' && hit.r !== undefined && hit.c !== undefined) {
        const st = p.state as ChessState;
        if (st.winner) return;
        const turnColor = st.turn === 1 ? 'w' : 'b';
        const sel = p.selected;
        if (sel?.r !== undefined && sel?.c !== undefined) {
          const moves = getChessMovesFrom(st, sel.r, sel.c);
          const match = moves.find((m) => m.to[0] === hit.r && m.to[1] === hit.c);
          if (match) {
            if (match.promotion) {
              setPendingPromo(match);
              return;
            }
            setSelected(null);
            p.onAction(match);
            return;
          }
        }
        const piece = st.board[hit.r][hit.c];
        if (piece && piece.color === turnColor) setSelected({ r: hit.r, c: hit.c });
        else setSelected(null);
        return;
      }

      if (p.gameId === 'dama' && hit.kind === 'cell' && hit.r !== undefined && hit.c !== undefined) {
        const st = p.state as CheckersState;
        if (st.winner) return;
        const valid = getCheckersValidMoves(st);
        const sel = p.selected;
        if (sel?.r !== undefined && sel?.c !== undefined) {
          const match = valid.find(
            (m) =>
              m.from[0] === sel.r &&
              m.from[1] === sel.c &&
              m.to[0] === hit.r &&
              m.to[1] === hit.c,
          );
          if (match) {
            if (!st.chainFrom) setSelected(null);
            p.onAction(match);
            return;
          }
        }
        if (st.chainFrom) {
          setSelected({ r: st.chainFrom[0], c: st.chainFrom[1] });
          return;
        }
        if (valid.some((m) => m.from[0] === hit.r && m.from[1] === hit.c)) {
          setSelected({ r: hit.r, c: hit.c });
        } else {
          setSelected(null);
        }
        return;
      }

      if (p.gameId === 'seega' && hit.kind === 'cell' && hit.r !== undefined && hit.c !== undefined) {
        const st = p.state as SeegaState;
        if (st.winner) return;
        const valid = getSeegaValidMoves(st);
        if (st.phase === 'place') {
          if (valid.some((m) => m.type === 'place' && m.to[0] === hit.r && m.to[1] === hit.c)) {
            p.onAction({ type: 'place', to: [hit.r, hit.c] } as SeegaMove);
          }
          return;
        }
        const sel = p.selected;
        if (sel?.r !== undefined && sel?.c !== undefined) {
          const match = valid.find(
            (m) =>
              m.type === 'move' &&
              m.from?.[0] === sel.r &&
              m.from?.[1] === sel.c &&
              m.to[0] === hit.r &&
              m.to[1] === hit.c,
          );
          if (match) {
            if (!st.chainFrom) setSelected(null);
            p.onAction(match);
            return;
          }
        }
        if (st.chainFrom) {
          setSelected({ r: st.chainFrom[0], c: st.chainFrom[1] });
          return;
        }
        if (st.board[hit.r][hit.c] === st.turn) {
          setSelected({ r: hit.r, c: hit.c });
        } else {
          setSelected(null);
        }
        return;
      }

      if (p.gameId === 'kalb_tafar' && hit.kind === 'cell' && hit.r !== undefined && hit.c !== undefined) {
        const st = p.state as KalbTafarState;
        if (st.winner) return;
        const valid = getKalbValidMoves(st);
        const sel = p.selected;
        if (sel?.r !== undefined && sel?.c !== undefined) {
          const match = valid.find(
            (m) =>
              m.from[0] === sel.r &&
              m.from[1] === sel.c &&
              m.to[0] === hit.r &&
              m.to[1] === hit.c,
          );
          if (match) {
            if (!st.chainFrom) setSelected(null);
            p.onAction(match);
            return;
          }
        }
        if (st.chainFrom) {
          setSelected({ r: st.chainFrom[0], c: st.chainFrom[1] });
          return;
        }
        if (valid.some((m) => m.from[0] === hit.r && m.from[1] === hit.c)) {
          setSelected({ r: hit.r, c: hit.c });
        } else {
          setSelected(null);
        }
        return;
      }

      if (p.gameId === 'safarjat' && hit.kind === 'node' && hit.idx !== undefined) {
        const st = p.state as SafarjatState;
        if (st.winner) return;
        const valid = getSafarjatValidMoves(st);
        const sel = p.selected;
        if (sel?.idx !== undefined) {
          const match = valid.find((m) => m.from === sel.idx && m.to === hit.idx);
          if (match) {
            setSelected(null);
            p.onAction(match);
            return;
          }
        }
        if (st.board[hit.idx] === st.turn) {
          setSelected({ idx: hit.idx });
        } else {
          setSelected(null);
        }
        return;
      }

      if (p.gameId === 'connect4' && hit.kind === 'col' && hit.col !== undefined) {
        const st = p.state as Connect4State;
        if (st.winner || st.board[0][hit.col] !== 0) return;
        p.onAction(hit.col);
        return;
      }

      if (p.gameId === 'ludo') {
        const st = p.state as LudoState;
        if (st.winner) return;
        if (hit.kind === 'ludo_die') {
          if (!st.rolled) p.onLudoRoll();
          return;
        }
        if (hit.kind === 'ludo_token' && hit.tokenIdx !== undefined) {
          const valid = getLudoValidTokens(st);
          if (valid.includes(hit.tokenIdx)) p.onAction(hit.tokenIdx);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const cw = Math.max(10, container.clientWidth);
      const ch = Math.max(10, container.clientHeight);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch, false);
      requestRender();
    });
    resizeObserver.observe(container);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      disposeTransientBoardObjects(boardRoot, geos, ctx.mats);
      ctx.mats?.dispose();
      geos.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  // Rebuild 3D board meshes whenever state / game / theme / selection / hint changes
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;

    const maxAniso = ctx.renderer.capabilities.getMaxAnisotropy();
    if (!ctx.mats || ctx.matsThemeId !== theme.id) {
      ctx.mats?.dispose();
      ctx.mats = buildThemeMaterials(theme, maxAniso);
      ctx.matsThemeId = theme.id;
    }
    const mats = ctx.mats;

    // Position camera preset cleanly per game on game switch
    if (ctx.lastGameId !== gameId) {
      ctx.lastGameId = gameId;
      ctx.controls.target.set(0, 0, 0);
      if (gameId === 'connect4') {
        ctx.camera.position.set(0, 2.2, 11.4);
      } else if (gameId === 'ludo') {
        ctx.camera.position.set(0, 12.2, 9.6);
      } else if (gameId === 'safarjat') {
        ctx.camera.position.set(0, 8.2, 6.8);
      } else if (gameId === 'seega' || gameId === 'kalb_tafar') {
        ctx.camera.position.set(0, 8.8, 7.6);
      } else {
        ctx.camera.position.set(0, 10.2, 9.2);
      }
      ctx.controls.update();
    }

    // Dispose transient meshes before clearing board (keep shared piece geometries & theme materials)
    disposeTransientBoardObjects(ctx.boardRoot, ctx.geos, ctx.mats);
    while (ctx.boardRoot.children.length > 0) {
      ctx.boardRoot.remove(ctx.boardRoot.children[0]);
    }
    ctx.clickables.length = 0;

    const root = ctx.boardRoot;
    const clickables = ctx.clickables;
    const geos = ctx.geos;

    const tileGeoCache = new THREE.BoxGeometry(0.98, 0.14, 0.98);
    const invisibleHitGeo = new THREE.BoxGeometry(0.98, 0.25, 0.98);
    const invisMat = new THREE.MeshBasicMaterial({ visible: false });
    const ringGeo = new THREE.TorusGeometry(0.42, 0.048, 10, 28);
    ringGeo.rotateX(Math.PI / 2);
    const dotGeo = new THREE.CylinderGeometry(0.18, 0.2, 0.08, 18);

    // Build game-specific full 3D board & meshes
    if (gameId === 'chess') {
      const st = state as ChessState;
      const hintMove = hint as ChessMove | null;
      const size = 8;
      const tile = 1;
      const half = (size * tile) / 2 - tile / 2;
      addBoardBasePlinth(root, size, size, 0.55, mats, ctx.shadowTex);

      const legalFromSel =
        selected?.r !== undefined && selected?.c !== undefined
          ? getChessMovesFrom(st, selected.r, selected.c)
          : [];

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const dr = flipped ? 7 - r : r;
          const dc = flipped ? 7 - c : c;
          const x = dc - half;
          const z = dr - half;
          const isLight = (r + c) % 2 === 0;
          const sq = new THREE.Mesh(tileGeoCache, isLight ? mats.squareLight : mats.squareDark);
          sq.position.set(x, 0, z);
          sq.receiveShadow = true;
          sq.userData = { kind: 'cell', r, c } as HitPayload;
          root.add(sq);
          clickables.push(sq);

          const isSel = selected?.r === r && selected?.c === c;
          const isHint =
            (hintMove?.from[0] === r && hintMove?.from[1] === c) ||
            (hintMove?.to[0] === r && hintMove?.to[1] === c);
          const isTarget = legalFromSel.some((m) => m.to[0] === r && m.to[1] === c);
          const piece = st.board[r][c];
          const isCheckedKing =
            st.check && piece?.type === 'k' && piece.color === (st.turn === 1 ? 'w' : 'b');

          if (isSel || isHint || isCheckedKing) {
            const ring = new THREE.Mesh(
              ringGeo,
              isCheckedKing ? mats.dangerRing : isHint ? mats.hintRing : mats.highlightRing,
            );
            ring.position.set(x, 0.09, z);
            root.add(ring);
          } else if (isTarget && !piece) {
            const dot = new THREE.Mesh(dotGeo, mats.targetDot);
            dot.position.set(x, 0.09, z);
            root.add(dot);
          } else if (isTarget && piece) {
            const ring = new THREE.Mesh(ringGeo, mats.targetDot);
            ring.position.set(x, 0.09, z);
            root.add(ring);
          }

          if (piece) {
            const isW = piece.color === 'w';
            const mesh3D = buildChessPiece3D(
              piece.type,
              isW,
              geos,
              isW ? mats.p1Piece : mats.p2Piece,
              isW ? mats.p1Accent : mats.p2Accent,
            );
            mesh3D.position.set(x, isSel ? 0.25 : 0.07, z);
            root.add(mesh3D);

            // Taller tap proxy matching piece column
            const proxy = new THREE.Mesh(invisibleHitGeo, invisMat);
            proxy.scale.set(0.95, 3.2, 0.95);
            proxy.position.set(x, 0.45, z);
            proxy.userData = { kind: 'cell', r, c } as HitPayload;
            root.add(proxy);
            clickables.push(proxy);
          }
        }
      }
    } else if (gameId === 'dama') {
      const st = state as CheckersState;
      const hintMove = hint as CheckersMove | null;
      const valid = disabled || st.winner ? [] : getCheckersValidMoves(st);
      const selMoves =
        selected?.r !== undefined && selected?.c !== undefined
          ? valid.filter((m) => m.from[0] === selected.r && m.from[1] === selected.c)
          : [];
      const half = 3.5;
      addBoardBasePlinth(root, 8, 8, 0.55, mats, ctx.shadowTex);

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const dr = flipped ? 7 - r : r;
          const dc = flipped ? 7 - c : c;
          const x = dc - half;
          const z = dr - half;
          const isLight = (r + c) % 2 === 0;
          const sq = new THREE.Mesh(tileGeoCache, isLight ? mats.squareLight : mats.squareDark);
          sq.position.set(x, 0, z);
          sq.receiveShadow = true;
          sq.userData = { kind: 'cell', r, c } as HitPayload;
          root.add(sq);
          clickables.push(sq);

          const isSel = selected?.r === r && selected?.c === c;
          const isHint =
            (hintMove?.from[0] === r && hintMove?.from[1] === c) ||
            (hintMove?.to[0] === r && hintMove?.to[1] === c);
          const isTarget = selMoves.some((m) => m.to[0] === r && m.to[1] === c);

          if (isSel || isHint) {
            const ring = new THREE.Mesh(ringGeo, isHint ? mats.hintRing : mats.highlightRing);
            ring.position.set(x, 0.09, z);
            root.add(ring);
          } else if (isTarget) {
            const dot = new THREE.Mesh(dotGeo, mats.targetDot);
            dot.position.set(x, 0.09, z);
            root.add(dot);
          }

          const cell = st.board[r][c];
          const owner = getCheckerOwner(cell);
          if (owner !== 0) {
            const disc = buildDamaDisc3D(
              isCheckerKing(cell),
              geos,
              owner === 1 ? mats.p1Piece : mats.p2Piece,
              owner === 1 ? mats.p1Accent : mats.p2Accent,
            );
            disc.position.set(x, isSel ? 0.28 : 0.07, z);
            root.add(disc);
          }
        }
      }
    } else if (gameId === 'seega' || gameId === 'kalb_tafar') {
      const isSeega = gameId === 'seega';
      const board = isSeega ? (state as SeegaState).board : (state as KalbTafarState).board;
      const winner = isSeega ? (state as SeegaState).winner : (state as KalbTafarState).winner;
      const hintMove = hint as (SeegaMove | KalbMove | null);
      const half = 2;
      const spacing = 1.18;
      const dim = 5 * spacing;

      addBoardBasePlinth(root, dim, dim, 0.62, mats, ctx.shadowTex);

      const seegaValid = isSeega && !disabled && !winner ? getSeegaValidMoves(state as SeegaState) : [];
      const kalbValid = !isSeega && !disabled && !winner ? getKalbValidMoves(state as KalbTafarState) : [];

      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const x = (c - half) * spacing;
          const z = (r - half) * spacing;
          const isCenter = isSeega && r === 2 && c === 2;
          const sq = new THREE.Mesh(
            new THREE.BoxGeometry(spacing - 0.06, 0.16, spacing - 0.06),
            isCenter
              ? mats.boardFrame
              : (r + c) % 2 === 0
                ? mats.felt
                : mats.squareDark,
          );
          sq.position.set(x, 0, z);
          sq.receiveShadow = true;
          sq.userData = { kind: 'cell', r, c } as HitPayload;
          root.add(sq);
          clickables.push(sq);

          // Engraved golden X mark in center sanctuary of Seega
          if (isCenter) {
            const barA = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.09), mats.goldTrim);
            barA.position.set(x, 0.1, z);
            barA.rotation.y = Math.PI / 4;
            const barB = barA.clone();
            barB.rotation.y = -Math.PI / 4;
            root.add(barA, barB);
          }

          const isSel = selected?.r === r && selected?.c === c;
          const isHint =
            (hintMove?.from?.[0] === r && hintMove?.from?.[1] === c) ||
            (hintMove?.to?.[0] === r && hintMove?.to?.[1] === c);

          const isTarget = isSeega
            ? seegaValid.some(
                (m) =>
                  (m.type === 'place' && m.to[0] === r && m.to[1] === c && (hintMove?.to?.[0] === r && hintMove?.to?.[1] === c)) ||
                  (m.type === 'move' &&
                    selected?.r !== undefined &&
                    m.from?.[0] === selected.r &&
                    m.from?.[1] === selected.c &&
                    m.to[0] === r &&
                    m.to[1] === c),
              )
            : kalbValid.some(
                (m) =>
                  selected?.r !== undefined &&
                  m.from[0] === selected.r &&
                  m.from[1] === selected.c &&
                  m.to[0] === r &&
                  m.to[1] === c,
              );

          if (isSel || isHint) {
            const ring = new THREE.Mesh(ringGeo, isHint ? mats.hintRing : mats.highlightRing);
            ring.scale.setScalar(1.08);
            ring.position.set(x, 0.11, z);
            root.add(ring);
          } else if (isTarget) {
            const dot = new THREE.Mesh(dotGeo, mats.targetDot);
            dot.position.set(x, 0.11, z);
            root.add(dot);
          }

          const val = board[r][c];
          if (val !== 0) {
            // Player 1 = glossy sculpted Cowrie Shell (ودع); Player 2 = smooth basalt river pebble (حصى)
            const piece3D = buildCowriePebble3D(
              val === 1,
              geos,
              val === 1 ? mats.p1Piece : mats.p2Piece,
              val === 1 ? mats.p1Accent : mats.p2Accent,
              1.18,
            );
            piece3D.position.set(x, isSel ? 0.3 : 0.08, z);
            piece3D.rotation.y = ((r * 5 + c) % 4) * 0.12 - 0.18; // Subtle organic placement feel
            root.add(piece3D);
          }
        }
      }
    } else if (gameId === 'safarjat') {
      const st = state as SafarjatState;
      const hintMove = hint as SafarjatMove | null;
      const valid = disabled || st.winner ? [] : getSafarjatValidMoves(st);
      const targets =
        selected?.idx !== undefined
          ? valid.filter((m) => m.from === selected.idx).map((m) => m.to)
          : [];

      const span = 2.05;
      addBoardBasePlinth(root, 6.2, 6.2, 0.62, mats, ctx.shadowTex);

      // Inlaid emerald felt tabletop
      const feltTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 5.6), mats.felt);
      feltTop.position.y = 0.02;
      feltTop.receiveShadow = true;
      root.add(feltTop);

      const coords: [number, number][] = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          coords.push([(c - 1) * span, (r - 1) * span]);
        }
      }

      // Raised antique brass geometric channels
      const linePairs: [number, number][] = [
        [0, 2], [3, 5], [6, 8],
        [0, 6], [1, 7], [2, 8],
        [0, 8], [2, 6],
      ];
      for (const [a, b] of linePairs) {
        const [x1, z1] = coords[a];
        const [x2, z2] = coords[b];
        const len = Math.hypot(x2 - x1, z2 - z1);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.14), mats.goldTrim);
        rail.position.set((x1 + x2) / 2, 0.11, (z1 + z2) / 2);
        rail.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
        rail.castShadow = true;
        rail.receiveShadow = true;
        root.add(rail);
      }

      // Winning beam highlight
      if (st.winningLine.length === 3) {
        const [x1, z1] = coords[st.winningLine[0]];
        const [x2, z2] = coords[st.winningLine[2]];
        const len = Math.hypot(x2 - x1, z2 - z1);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(len + 0.5, 0.12, 0.22), mats.hintRing);
        beam.position.set((x1 + x2) / 2, 0.15, (z1 + z2) / 2);
        beam.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
        root.add(beam);
      }

      coords.forEach(([x, z], idx) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 24), mats.goldTrim);
        cup.position.set(x, 0.1, z);
        cup.receiveShadow = true;
        cup.userData = { kind: 'node', idx } as HitPayload;
        root.add(cup);
        clickables.push(cup);

        const isSel = selected?.idx === idx;
        const isHint = hintMove?.from === idx || hintMove?.to === idx;
        const isTarget = targets.includes(idx);

        if (isSel || isHint) {
          const ring = new THREE.Mesh(ringGeo, isHint ? mats.hintRing : mats.highlightRing);
          ring.scale.setScalar(1.3);
          ring.position.set(x, 0.19, z);
          root.add(ring);
        } else if (isTarget) {
          const dot = new THREE.Mesh(dotGeo, mats.targetDot);
          dot.scale.setScalar(1.25);
          dot.position.set(x, 0.2, z);
          root.add(dot);
        }

        const val = st.board[idx];
        if (val !== 0) {
          const stone = buildCowriePebble3D(
            val === 1,
            geos,
            val === 1 ? mats.p1Piece : mats.squareLight,
            val === 1 ? mats.p1Accent : mats.goldTrim,
            1.42,
          );
          stone.position.set(x, isSel ? 0.42 : 0.15, z);
          root.add(stone);

          const proxy = new THREE.Mesh(invisibleHitGeo, invisMat);
          proxy.scale.set(1.15, 2.2, 1.15);
          proxy.position.set(x, 0.35, z);
          proxy.userData = { kind: 'node', idx } as HitPayload;
          root.add(proxy);
          clickables.push(proxy);
        }
      });
    } else if (gameId === 'ludo') {
      const st = state as LudoState;
      const validTokens = disabled || st.winner ? [] : getLudoValidTokens(st);
      const hintTk = hint as number | null;
      const tile = 0.62;
      const span = 15 * tile;
      const half = span / 2 - tile / 2;

      addBoardBasePlinth(root, span, span, 0.55, mats, ctx.shadowTex);

      const trackMap = new Map<string, number>();
      LUDO_TRACK.forEach(([r, c], i) => trackMap.set(`${r}-${c}`, i));
      const home1Set = new Set(LUDO_HOME_PATH[1].slice(0, 5).map(([r, c]) => `${r}-${c}`));
      const home2Set = new Set(LUDO_HOME_PATH[2].slice(0, 5).map(([r, c]) => `${r}-${c}`));
      const base1Slots = new Set(LUDO_BASE_SLOTS[1].map(([r, c]) => `${r}-${c}`));
      const base2Slots = new Set(LUDO_BASE_SLOTS[2].map(([r, c]) => `${r}-${c}`));

      const ludoTileGeo = new THREE.BoxGeometry(tile - 0.03, 0.12, tile - 0.03);
      const rubyHomeMat = new THREE.MeshStandardMaterial({
        color: '#8D2828',
        roughness: 0.46,
        metalness: 0.08,
      });
      const goldHomeMat = new THREE.MeshStandardMaterial({
        color: '#B89226',
        roughness: 0.36,
        metalness: 0.38,
      });

      for (let r = 0; r < 15; r++) {
        for (let c = 0; c < 15; c++) {
          const key = `${r}-${c}`;
          const x = c * tile - half;
          const z = r * tile - half;
          const inTL = r < 6 && c < 6;
          const inTR = r < 6 && c > 8;
          const inBL = r > 8 && c < 6;
          const inBR = r > 8 && c > 8;
          const inCenter = r >= 6 && r <= 8 && c >= 6 && c <= 8;
          const tIdx = trackMap.get(key);

          let mat: THREE.Material = mats.squareLight;
          if (inTR) mat = rubyHomeMat;
          else if (inBL) mat = goldHomeMat;
          else if (inTL || inBR) mat = mats.squareDark;
          else if (inCenter) mat = mats.boardFrame;
          else if (home1Set.has(key) || tIdx === 39) mat = mats.p1Piece;
          else if (home2Set.has(key) || tIdx === 13) mat = mats.rubyPiece;

          const sq = new THREE.Mesh(ludoTileGeo, mat);
          sq.position.set(x, 0, z);
          sq.receiveShadow = true;
          root.add(sq);

          if (base1Slots.has(key) || base2Slots.has(key)) {
            const slotRing = new THREE.Mesh(
              new THREE.TorusGeometry(tile * 0.34, 0.03, 8, 20),
              mats.goldTrim,
            );
            slotRing.rotation.x = Math.PI / 2;
            slotRing.position.set(x, 0.08, z);
            root.add(slotRing);
          }

          if (tIdx !== undefined && LUDO_SAFE_TRACK_INDICES.has(tIdx)) {
            const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.goldTrim);
            gem.position.set(x, 0.1, z);
            root.add(gem);
          }
        }
      }

      // Center crown pedestal
      const centerGoal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.65, 0.25, 8),
        mats.goldTrim,
      );
      centerGoal.position.set(0, 0.15, 0);
      centerGoal.castShadow = true;
      root.add(centerGoal);

      // Draw sculpted 3D pawns for both players
      const placePawn = (player: PlayerNum, idx: number, prog: number) => {
        if (prog === 56) return;
        const [r, c] = getTokenCoord(player, idx, prog);
        const x = c * tile - half;
        const z = r * tile - half;
        const isSel = player === st.turn && validTokens.includes(idx);
        const isHint = player === st.turn && hintTk === idx;

        const pawn = buildLudoPawn3D(
          geos,
          player === 1 ? mats.p1Piece : mats.rubyPiece,
          player === 1 ? mats.p1Accent : mats.rubyAccent,
        );
        pawn.scale.setScalar(0.86);
        pawn.position.set(x, isSel ? 0.18 : 0.06, z);
        root.add(pawn);

        if (isSel || isHint) {
          const ring = new THREE.Mesh(ringGeo, isHint ? mats.hintRing : mats.highlightRing);
          ring.scale.setScalar(0.68);
          ring.position.set(x, 0.09, z);
          root.add(ring);
        }

        if (isSel) {
          const proxy = new THREE.Mesh(invisibleHitGeo, invisMat);
          proxy.scale.set(0.75, 2.5, 0.75);
          proxy.position.set(x, 0.35, z);
          proxy.userData = { kind: 'ludo_token', tokenIdx: idx } as HitPayload;
          root.add(proxy);
          clickables.push(proxy);
        }
      };

      st.tokens.p1.forEach((p, i) => placePawn(1, i, p));
      st.tokens.p2.forEach((p, i) => placePawn(2, i, p));

      // Real 3D Die perched next to the board
      const dieObj = buildDie3D(st.die ?? 6);
      dieObj.position.set(0, 0.08, span / 2 + 1.15);
      dieObj.rotation.y = 0.25;
      root.add(dieObj);

      const dieHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), invisMat);
      dieHit.position.set(0, 0.55, span / 2 + 1.15);
      dieHit.userData = { kind: 'ludo_die' } as HitPayload;
      root.add(dieHit);
      clickables.push(dieHit);
    } else if (gameId === 'connect4') {
      const st = state as Connect4State;
      const hintCol = hint as number | null;
      const boardW = 7.4;
      const boardH = 6.2;

      // Ground contact shadow
      const shGeo = new THREE.PlaneGeometry(10.5, 4.2);
      shGeo.rotateX(-Math.PI / 2);
      const shMesh = new THREE.Mesh(
        shGeo,
        new THREE.MeshBasicMaterial({
          map: ctx.shadowTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        }),
      );
      shMesh.position.y = -boardH / 2 - 0.35;
      root.add(shMesh);

      // Carved wooden base stand
      const stand = new THREE.Mesh(new THREE.BoxGeometry(boardW + 1.4, 0.55, 2.2), mats.boardFrame);
      stand.position.y = -boardH / 2 - 0.1;
      stand.castShadow = true;
      stand.receiveShadow = true;
      root.add(stand);

      // Side brass/wood pillars
      const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, boardH + 0.35, 0.78), mats.goldTrim);
      leftPillar.position.set(-boardW / 2 - 0.12, 0.1, 0);
      leftPillar.castShadow = true;
      const rightPillar = leftPillar.clone();
      rightPillar.position.x = boardW / 2 + 0.12;
      root.add(leftPillar, rightPillar);

      // Rear recessed emerald felt wall
      const backPlate = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, 0.16), mats.boardFrame);
      backPlate.position.set(0, 0.15, -0.22);
      backPlate.receiveShadow = true;
      root.add(backPlate);

      // Horizontal & vertical lattice dividers
      for (let r = 0; r < C4_ROWS; r++) {
        for (let c = 0; c < C4_COLS; c++) {
          const x = (c - 3) * 1.02;
          const y = (2.5 - r) * 0.98 + 0.18;

          const rim = new THREE.Mesh(
            new THREE.TorusGeometry(0.42, 0.055, 10, 24),
            hintCol === c ? mats.hintRing : mats.goldTrim,
          );
          rim.position.set(x, y, 0.18);
          root.add(rim);

          const val = st.board[r][c];
          if (val !== 0) {
            const isWin = st.winningCells.some(([wr, wc]) => wr === r && wc === c);
            const disc = new THREE.Mesh(
              geos.c4Disc,
              isWin
                ? mats.hintRing
                : val === 1
                  ? mats.p1Piece
                  : mats.squareLight,
            );
            disc.position.set(x, y, 0);
            disc.castShadow = true;
            disc.receiveShadow = true;
            root.add(disc);
          }
        }

        // Invisible clickable column proxy
        if (r === 0) {
          for (let c = 0; c < C4_COLS; c++) {
            const x = (c - 3) * 1.02;
            const colHit = new THREE.Mesh(new THREE.BoxGeometry(0.98, boardH + 1.1, 0.9), invisMat);
            colHit.position.set(x, 0.35, 0.1);
            colHit.userData = { kind: 'col', col: c } as HitPayload;
            root.add(colHit);
            clickables.push(colHit);
          }
        }
      }
    }

    ctx.requestRender();
  }, [gameId, state, theme, disabled, hint, selected, flipped]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#0B2D20] border border-[#D4AF37]/30 p-6 text-center text-sm font-bold text-[#F5EFE0]">
        تعذر تشغيل العرض ثلاثي الأبعاد على هذا الجهاز — يمكنك التبديل إلى 2D من الأعلى.
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center">
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="h-full w-full overflow-hidden rounded-2xl"
      />

      {/* Handy die roll button overlay ONLY for Ludo when it's player's turn to roll */}
      {gameId === 'ludo' &&
        !disabled &&
        !(state as LudoState).rolled &&
        !(state as LudoState).winner && (
          <button
            type="button"
            onClick={onLudoRoll}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-2xl bg-[#D4AF37] px-5 py-2.5 text-sm font-extrabold text-[#0A2E20] shadow-xl active:scale-95 transition-transform"
          >
            <Dices className="h-4 w-4" />
            <span>ارمِ النرد</span>
          </button>
        )}

      {/* Chess Pawn Promotion Picker */}
      {pendingPromo && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 p-4">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#0D3627] border border-[#D4AF37]/40 p-5 shadow-2xl animate-pop-in">
            <span className="text-base font-bold text-[#F5EFE0]">ترقية البيدق</span>
            <div className="flex items-center gap-3">
              {(['q', 'r', 'b', 'n'] as PieceType[]).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => {
                    const mv: ChessMove = { ...pendingPromo, promotion: pt };
                    setPendingPromo(null);
                    setSelected(null);
                    onAction(mv);
                  }}
                  className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#144B37] border border-[#D4AF37]/40 text-2xl font-bold text-[#F5DC84] hover:bg-[#1B6047] transition-colors"
                >
                  {pt === 'q' ? '♛' : pt === 'r' ? '♜' : pt === 'b' ? '♝' : '♞'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
