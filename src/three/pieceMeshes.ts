import * as THREE from 'three';
import type { PieceType } from '../games/chess';

function enableShadow(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function makeLathe(pts: [number, number][], segs = 20): THREE.LatheGeometry {
  const vectors = pts.map(([x, y]) => new THREE.Vector2(Math.max(0.002, x), y));
  return new THREE.LatheGeometry(vectors, segs);
}

/**
 * Shared procedural geometry cache so pieces across the entire board share GPU buffers.
 */
export interface SharedPieceGeos {
  chessPawn: THREE.BufferGeometry;
  chessRook: THREE.BufferGeometry;
  chessBishop: THREE.BufferGeometry;
  chessQueen: THREE.BufferGeometry;
  chessKing: THREE.BufferGeometry;
  chessBasePedestal: THREE.BufferGeometry;
  knightHead: THREE.BufferGeometry;
  pebbleBody: THREE.BufferGeometry;
  cowrieLip: THREE.BufferGeometry;
  damaDisc: THREE.BufferGeometry;
  damaRing: THREE.BufferGeometry;
  crownSpike: THREE.BufferGeometry;
  ludoPawnBody: THREE.BufferGeometry;
  ludoPawnHead: THREE.BufferGeometry;
  c4Disc: THREE.BufferGeometry;
  dispose: () => void;
}

export function createSharedPieceGeos(): SharedPieceGeos {
  const chessPawn = makeLathe([
    [0.34, 0.0],
    [0.35, 0.08],
    [0.27, 0.16],
    [0.16, 0.36],
    [0.13, 0.56],
    [0.22, 0.62],
    [0.14, 0.69],
    [0.18, 0.8],
    [0.16, 0.91],
    [0.02, 0.97],
  ]);

  const chessRook = makeLathe([
    [0.36, 0.0],
    [0.37, 0.1],
    [0.29, 0.2],
    [0.22, 0.3],
    [0.2, 0.72],
    [0.29, 0.82],
    [0.3, 1.0],
    [0.22, 1.0],
    [0.22, 0.91],
    [0.02, 0.91],
  ]);

  const chessBishop = makeLathe([
    [0.35, 0.0],
    [0.36, 0.1],
    [0.28, 0.2],
    [0.16, 0.44],
    [0.14, 0.68],
    [0.24, 0.74],
    [0.16, 0.82],
    [0.22, 0.96],
    [0.15, 1.15],
    [0.06, 1.24],
    [0.02, 1.26],
  ]);

  const chessQueen = makeLathe([
    [0.38, 0.0],
    [0.39, 0.11],
    [0.3, 0.22],
    [0.18, 0.46],
    [0.15, 0.8],
    [0.26, 0.88],
    [0.17, 0.96],
    [0.28, 1.16],
    [0.23, 1.28],
    [0.15, 1.36],
    [0.02, 1.38],
  ]);

  const chessKing = makeLathe([
    [0.39, 0.0],
    [0.4, 0.12],
    [0.31, 0.24],
    [0.19, 0.48],
    [0.16, 0.86],
    [0.28, 0.94],
    [0.18, 1.02],
    [0.29, 1.24],
    [0.26, 1.36],
    [0.04, 1.4],
  ]);

  const chessBasePedestal = makeLathe([
    [0.36, 0.0],
    [0.37, 0.11],
    [0.29, 0.22],
    [0.2, 0.3],
    [0.02, 0.3],
  ]);

  // Sculpted Knight silhouette via beveled ExtrudeGeometry
  const knightShape = new THREE.Shape();
  knightShape.moveTo(-0.2, 0.0);
  knightShape.lineTo(0.2, 0.0);
  knightShape.quadraticCurveTo(0.22, 0.32, 0.12, 0.56);
  knightShape.lineTo(0.28, 0.64);
  knightShape.quadraticCurveTo(0.32, 0.72, 0.22, 0.78);
  knightShape.lineTo(0.06, 0.88);
  knightShape.lineTo(-0.02, 1.0); // ear
  knightShape.lineTo(-0.08, 0.86);
  knightShape.quadraticCurveTo(-0.24, 0.74, -0.24, 0.44);
  knightShape.quadraticCurveTo(-0.24, 0.22, -0.2, 0.0);

  const knightHead = new THREE.ExtrudeGeometry(knightShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  knightHead.center();
  knightHead.translate(0, 0.42, 0);

  // Smooth river pebble / cowrie shell dome
  const pebbleBody = new THREE.SphereGeometry(0.34, 22, 16);
  pebbleBody.scale(1.0, 0.48, 0.84);
  pebbleBody.translate(0, 0.14, 0);

  const cowrieLip = new THREE.BoxGeometry(0.42, 0.05, 0.075);

  const damaDisc = new THREE.CylinderGeometry(0.36, 0.39, 0.18, 28);
  damaDisc.translate(0, 0.09, 0);

  const damaRing = new THREE.TorusGeometry(0.24, 0.032, 10, 24);
  damaRing.rotateX(Math.PI / 2);

  const crownSpike = new THREE.ConeGeometry(0.055, 0.16, 8);

  const ludoPawnBody = makeLathe([
    [0.24, 0.0],
    [0.25, 0.07],
    [0.19, 0.14],
    [0.11, 0.42],
    [0.15, 0.48],
    [0.09, 0.54],
    [0.02, 0.55],
  ]);

  const ludoPawnHead = new THREE.SphereGeometry(0.14, 18, 14);
  ludoPawnHead.translate(0, 0.65, 0);

  const c4Disc = new THREE.CylinderGeometry(0.38, 0.38, 0.2, 24);
  c4Disc.rotateX(Math.PI / 2);

  const list = [
    chessPawn,
    chessRook,
    chessBishop,
    chessQueen,
    chessKing,
    chessBasePedestal,
    knightHead,
    pebbleBody,
    cowrieLip,
    damaDisc,
    damaRing,
    crownSpike,
    ludoPawnBody,
    ludoPawnHead,
    c4Disc,
  ];

  return {
    chessPawn,
    chessRook,
    chessBishop,
    chessQueen,
    chessKing,
    chessBasePedestal,
    knightHead,
    pebbleBody,
    cowrieLip,
    damaDisc,
    damaRing,
    crownSpike,
    ludoPawnBody,
    ludoPawnHead,
    c4Disc,
    dispose: () => list.forEach((g) => g.dispose()),
  };
}

export function buildChessPiece3D(
  type: PieceType,
  isWhite: boolean,
  geos: SharedPieceGeos,
  mainMat: THREE.Material,
  accentMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();

  if (type === 'n') {
    const base = new THREE.Mesh(geos.chessBasePedestal, mainMat);
    const head = new THREE.Mesh(geos.knightHead, mainMat);
    head.position.y = 0.2;
    head.rotation.y = isWhite ? Math.PI / 2 : -Math.PI / 2;
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.032, 8, 20),
      accentMat,
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.25;
    group.add(base, head, collar);
  } else {
    const geoMap: Record<Exclude<PieceType, 'n'>, THREE.BufferGeometry> = {
      p: geos.chessPawn,
      r: geos.chessRook,
      b: geos.chessBishop,
      q: geos.chessQueen,
      k: geos.chessKing,
    };
    const body = new THREE.Mesh(geoMap[type], mainMat);
    group.add(body);

    // Secondary & accent details
    if (type === 'r') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.09), accentMat);
        merlon.position.set(Math.cos(a) * 0.23, 1.04, Math.sin(a) * 0.23);
        merlon.rotation.y = -a;
        group.add(merlon);
      }
    } else if (type === 'b') {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), accentMat);
      finial.position.y = 1.29;
      group.add(finial);
    } else if (type === 'q') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), accentMat);
        bead.position.set(Math.cos(a) * 0.22, 1.32, Math.sin(a) * 0.22);
        group.add(bead);
      }
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), accentMat);
      orb.position.y = 1.44;
      group.add(orb);
    } else if (type === 'k') {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.34, 0.075), accentMat);
      vBar.position.y = 1.54;
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.075), accentMat);
      hBar.position.y = 1.58;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.21, 0.028, 8, 22),
        accentMat,
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.94;
      group.add(vBar, hBar, band);
    }
  }

  // Base brass ring accent
  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(type === 'p' ? 0.34 : 0.37, 0.022, 8, 24),
    accentMat,
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.04;
  group.add(baseRing);

  enableShadow(group);
  return group;
}

/**
 * Authentic Cowrie Shell (ودع مجسم) or smooth polished River Pebble (حصى)
 * for Seega, Safarjat, and Kalb Tafar!
 */
export function buildCowriePebble3D(
  isCowrie: boolean,
  geos: SharedPieceGeos,
  mainMat: THREE.Material,
  accentMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const group = new THREE.Group();

  const body = new THREE.Mesh(geos.pebbleBody, mainMat);
  group.add(body);

  if (isCowrie) {
    // Classic dorsal ridge & gleaming slit of a carved cowrie shell (ودع)
    const ridge = new THREE.Mesh(geos.cowrieLip, accentMat);
    ridge.position.y = 0.285;
    group.add(ridge);

    const lipLeft = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.02, 8, 16, Math.PI),
      accentMat,
    );
    lipLeft.rotation.x = Math.PI / 2;
    lipLeft.position.set(0, 0.27, 0.02);
    group.add(lipLeft);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.022, 8, 24),
      accentMat,
    );
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1, 0.84, 1);
    rim.position.y = 0.05;
    group.add(rim);
  } else {
    // Subtle carved bezel ring on dark river pebble (حصى مصقول)
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.02, 8, 22),
      accentMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.scale.set(1, 0.84, 1);
    ring.position.y = 0.14;
    group.add(ring);
  }

  group.scale.setScalar(scale);
  enableShadow(group);
  return group;
}

export function buildDamaDisc3D(
  isKing: boolean,
  geos: SharedPieceGeos,
  mainMat: THREE.Material,
  accentMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();
  const baseDisc = new THREE.Mesh(geos.damaDisc, mainMat);
  const ring = new THREE.Mesh(geos.damaRing, accentMat);
  ring.position.y = 0.185;
  group.add(baseDisc, ring);

  if (isKing) {
    const topDisc = new THREE.Mesh(geos.damaDisc, mainMat);
    topDisc.position.y = 0.19;
    const crownBand = new THREE.Mesh(geos.damaRing, accentMat);
    crownBand.position.y = 0.375;
    group.add(topDisc, crownBand);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(geos.crownSpike, accentMat);
      spike.position.set(Math.cos(a) * 0.2, 0.44, Math.sin(a) * 0.2);
      group.add(spike);
    }
  }

  enableShadow(group);
  return group;
}

export function buildLudoPawn3D(
  geos: SharedPieceGeos,
  mainMat: THREE.Material,
  accentMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();
  const body = new THREE.Mesh(geos.ludoPawnBody, mainMat);
  const head = new THREE.Mesh(geos.ludoPawnHead, mainMat);
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.145, 0.025, 8, 16),
    accentMat,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.49;
  group.add(body, head, collar);
  enableShadow(group);
  return group;
}

export function buildDie3D(value: number): THREE.Group {
  const group = new THREE.Group();
  const size = 0.86;
  const matBody = new THREE.MeshStandardMaterial({
    color: 0xf6f0de,
    roughness: 0.28,
    metalness: 0.05,
  });
  const matPip = new THREE.MeshStandardMaterial({
    color: 0x0a2e20,
    roughness: 0.4,
    metalness: 0.2,
  });

  const cube = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), matBody);
  cube.position.y = size / 2;
  group.add(cube);

  const pipsByVal: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [[-0.22, -0.22], [0.22, 0.22]],
    3: [[-0.22, -0.22], [0, 0], [0.22, 0.22]],
    4: [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]],
    5: [[-0.22, -0.22], [0.22, -0.22], [0, 0], [-0.22, 0.22], [0.22, 0.22]],
    6: [[-0.22, -0.24], [0.22, -0.24], [-0.22, 0], [0.22, 0], [-0.22, 0.24], [0.22, 0.24]],
  };

  const pipGeo = new THREE.SphereGeometry(0.068, 12, 10);
  for (const [px, pz] of pipsByVal[value] ?? pipsByVal[1]) {
    const pip = new THREE.Mesh(pipGeo, matPip);
    pip.scale.y = 0.35;
    pip.position.set(px, size + 0.005, pz);
    group.add(pip);
  }

  enableShadow(group);
  return group;
}
