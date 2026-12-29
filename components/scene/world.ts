import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SEABED } from '@/lib/dive';
import { KIND, solidFragment, solidVertex } from './shaders';

/** Deterministic hash so the city looks the same on every visit. */
export const rand = (a: number, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export type Path = { from: THREE.Vector3; to: THREE.Vector3; length: number };

const COLOR = {
  steel: new THREE.Color('#3f7480'),
  pipe: new THREE.Color('#5d8f96'),
  deck: new THREE.Color('#4b7d86'),
  clay: [new THREE.Color('#8fb9bb'), new THREE.Color('#739fa5'), new THREE.Color('#a9c9c6')],
  ink: new THREE.Color('#0c2630'),
};

export function solidMaterial(uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({ uniforms, vertexShader: solidVertex, fragmentShader: solidFragment });
}

type Piece = { matrix: THREE.Matrix4; color: THREE.Color; seed: number; kind: number };

/** Collects pieces that share a geometry, then draws them all in one call. */
export class Batch {
  private pieces: Piece[] = [];
  constructor(private geometry: THREE.BufferGeometry) {}

  add(
    [x, y, z]: [number, number, number],
    [sx, sy, sz]: [number, number, number],
    color: THREE.Color,
    kind: number = KIND.plain,
    rotation = new THREE.Quaternion(),
  ) {
    const matrix = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(sx, sy, sz));
    this.pieces.push({ matrix, color, seed: rand(this.pieces.length, 3), kind });
  }

  build(material: THREE.Material): THREE.InstancedMesh {
    const n = this.pieces.length;
    const mesh = new THREE.InstancedMesh(this.geometry, material, n);
    const colors = new Float32Array(n * 3);
    const info = new Float32Array(n * 2);
    this.pieces.forEach((piece, i) => {
      mesh.setMatrixAt(i, piece.matrix);
      // Written as plain sRGB: the shader works in display colours throughout.
      const { r, g, b } = piece.color.clone().convertLinearToSRGB();
      colors.set([r, g, b], i * 3);
      info.set([piece.seed, piece.kind], i * 2);
    });
    this.geometry.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3));
    this.geometry.setAttribute('aInfo', new THREE.InstancedBufferAttribute(info, 2));
    mesh.frustumCulled = false;
    return mesh;
  }
}

/** Half-width of the tower at a given height: a slim leg at the surface, broad at the seabed. */
const towerHalf = (y: number) => 1.5 + Math.min(1, -y / -SEABED) * 4.1;

/** The cabin, the tower beneath it and the city it stands on. */
export function buildWorld(material: THREE.Material) {
  const box = new Batch(new THREE.BoxGeometry(1, 1, 1));
  const drum = new Batch(new THREE.CylinderGeometry(0.5, 0.5, 1, 28));
  const roof = new Batch(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4));
  const paths: Path[] = [];
  const street = (from: THREE.Vector3, to: THREE.Vector3) => paths.push({ from, to, length: from.distanceTo(to) });

  const up = new THREE.Vector3(0, 1, 0);
  const beam = (a: THREE.Vector3, b: THREE.Vector3, width: number) => {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const direction = b.clone().sub(a);
    const length = direction.length();
    const turn = new THREE.Quaternion().setFromUnitVectors(up, direction.normalize());
    box.add([mid.x, mid.y, mid.z], [width, length, width], COLOR.steel, KIND.plain, turn);
  };

  // Cabin
  const cream = new THREE.Color('#f7efe2');
  const red = new THREE.Color('#dd4a2e');
  const glow = new THREE.Color('#ffc56e');
  box.add([0, 0.95, 0], [4.1, 0.2, 4.1], COLOR.ink);
  box.add([0, 1.72, 0], [1.9, 1.35, 1.9], cream);
  roof.add([0, 2.83, 0], [2.5, 0.95, 2.5], red);
  box.add([0.55, 3.05, -0.3], [0.26, 0.8, 0.26], new THREE.Color('#b9371f'));
  for (let side = 0; side < 4; side++) {
    const turn = new THREE.Quaternion().setFromAxisAngle(up, (side * Math.PI) / 2);
    const place = (x: number, y: number, z: number): [number, number, number] => {
      const v = new THREE.Vector3(x, y, z).applyQuaternion(turn);
      return [v.x, v.y, v.z];
    };
    if (side % 2 === 0) box.add(place(0.42, 1.5, 0.96), [0.42, 0.9, 0.06], COLOR.ink, KIND.plain, turn);
    box.add(place(-0.42, 1.8, 0.96), [0.5, 0.48, 0.06], glow, KIND.plain, turn);
    if (side % 2) box.add(place(0.42, 1.8, 0.96), [0.5, 0.48, 0.06], glow, KIND.plain, turn);
    box.add(place(0, 1.5, 2), [4.05, 0.05, 0.05], COLOR.ink, KIND.plain, turn);
    for (let i = 0; i < 7; i++) box.add(place(-2 + i * 0.67, 1.27, 2), [0.04, 0.46, 0.04], COLOR.ink);
  }

  // Tower frame
  const step = 4.2;
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const at = (corner: number, y: number) => {
    const half = towerHalf(Math.min(y, 0));
    return new THREE.Vector3(corners[corner][0] * half, y, corners[corner][1] * half);
  };
  for (let y = 0.9; y > SEABED; y -= step) {
    const low = Math.max(y - step, SEABED);
    for (let c = 0; c < 4; c++) {
      const next = (c + 1) % 4;
      beam(at(c, y), at(c, low), 0.32);
      beam(at(c, low), at(next, low), 0.16);
      beam(at(c, y), at(next, low), 0.11);
      beam(at(next, y), at(c, low), 0.11);
    }
  }

  // Core pipes that carry requests all the way down
  for (const [x, z] of [
    [-0.55, 0],
    [0.55, 0],
    [0, 0.55],
    [0, -0.55],
  ]) {
    drum.add([x, (0.9 + SEABED) / 2, z], [0.2, 0.9 - SEABED, 0.2], COLOR.pipe);
    street(new THREE.Vector3(x * 1.32, 0, z * 1.32), new THREE.Vector3(x * 1.32, SEABED, z * 1.32));
  }

  // Decks, each a small district
  let level = 0;
  for (let y = -6.2; y > SEABED + 9; y -= 8.4 + rand(level) * 1.6, level++) {
    const half = towerHalf(y) + 0.9;
    box.add([0, y, 0], [half * 2, 0.32, half * 2], COLOR.deck, KIND.deck);
    const floor = y + 0.16;
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      street(new THREE.Vector3(dx * 0.8, floor + 0.1, dz * 0.8), new THREE.Vector3(dx * half, floor + 0.1, dz * half));
    }
    const lot = 1.18;
    const count = Math.floor((half - 0.45) / lot);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        for (let i = 0; i < count; i++) {
          for (let j = 0; j < count; j++) {
            const id = level * 400 + (sx + 1) * 90 + (sz + 1) * 45 + i * 9 + j;
            const r = rand(id, 1);
            if (r < 0.1) continue;
            const x = sx * (0.45 + (i + 0.5) * lot);
            const z = sz * (0.45 + (j + 0.5) * lot);
            const height = 0.7 + rand(id, 2) ** 1.6 * 4.4;
            const color = COLOR.clay[Math.floor(rand(id, 4) * 3)];
            if (r > 0.86) {
              drum.add([x, floor + height * 0.35, z], [1.02, height * 0.7, 1.02], color);
              continue;
            }
            box.add([x, floor + height / 2, z], [1.08, height, 1.08], color, KIND.building);
            if (r > 0.6) box.add([x + 0.15, floor + height + 0.14, z - 0.1], [0.42, 0.28, 0.42], COLOR.pipe);
          }
        }
      }
    }
  }

  // Seabed city
  const block = 1.75;
  const reach = 23;
  const edge = reach * block;
  box.add([0, SEABED - 0.5, 0], [edge * 2.6, 1, edge * 2.6], new THREE.Color('#1f4a55'));
  for (let i = -reach; i <= reach; i++) {
    if (i % 5 === 0) {
      const line = i * block;
      box.add([line, SEABED + 0.02, 0], [0.16, 0.05, edge * 2], new THREE.Color('#e8813a'), KIND.bright);
      box.add([0, SEABED + 0.02, line], [edge * 2, 0.05, 0.16], new THREE.Color('#e8813a'), KIND.bright);
      street(new THREE.Vector3(line, SEABED + 0.25, -edge), new THREE.Vector3(line, SEABED + 0.25, edge));
      street(new THREE.Vector3(-edge, SEABED + 0.25, line), new THREE.Vector3(edge, SEABED + 0.25, line));
      continue;
    }
    for (let j = -reach; j <= reach; j++) {
      const distance = Math.hypot(i, j);
      if (j % 5 === 0 || distance > reach + 0.5) continue;
      const x = i * block;
      const z = j * block;
      if (Math.max(Math.abs(x), Math.abs(z)) < 6.4) continue;
      const cluster = rand(Math.floor(i / 5) + 50, Math.floor(j / 5) + 50);
      const height = 0.5 + (cluster ** 2 * 6 + rand(i + 99, j) ** 2 * 3.4) * (1.15 - distance / reach);
      box.add([x, SEABED + height / 2, z], [1.56, height, 1.56], COLOR.clay[Math.floor(rand(i, j) * 3)], KIND.building);
    }
  }

  const group = new THREE.Group();
  group.add(box.build(material), drum.build(material), roof.build(material));
  return { group, paths };
}

/** The diver: a dark figure with an orange tank, facing +x. Legs are returned for the kick. */
export function buildDiver(material: THREE.Material) {
  const suit = new THREE.Color('#0b2a33');
  const group = new THREE.Group();
  const part = (geometry: THREE.BufferGeometry, color: THREE.Color, kind: number = KIND.plain) => {
    const batch = new Batch(geometry);
    batch.add([0, 0, 0], [1, 1, 1], color, kind);
    const mesh = batch.build(material);
    group.add(mesh);
    return mesh;
  };
  const limb = (radius: number, length: number) =>
    new THREE.CapsuleGeometry(radius, length, 4, 10).rotateZ(Math.PI / 2).translate(-length / 2, 0, 0);

  part(new THREE.CapsuleGeometry(0.17, 0.62, 4, 12).rotateZ(Math.PI / 2), suit);
  part(new THREE.SphereGeometry(0.17, 16, 12).translate(0.62, 0.04, 0), suit);
  part(new THREE.BoxGeometry(0.1, 0.12, 0.2).translate(0.77, 0.04, 0), new THREE.Color('#c9fbf6'), KIND.bright);
  part(
    new THREE.CapsuleGeometry(0.11, 0.42, 4, 12).rotateZ(Math.PI / 2).translate(-0.02, 0.25, 0),
    new THREE.Color('#f59a2b'),
    KIND.bright,
  );
  const arm = part(limb(0.055, 0.5).rotateZ(2.5).translate(0.3, -0.08, 0.16), suit);
  arm.position.y = -0.02;
  const legs = [-0.09, 0.09].map((z) => {
    const leg = part(limb(0.075, 0.85), suit);
    leg.position.set(-0.42, 0, z);
    const fin = new Batch(new THREE.BoxGeometry(0.42, 0.04, 0.2).translate(-1.12, 0, 0));
    fin.add([0, 0, 0], [1, 1, 1], new THREE.Color('#f59a2b'), KIND.bright);
    leg.add(fin.build(material));
    return leg;
  });
  return { group, legs };
}

/** A small fish facing +x: a flattened body with a tail. */
export function fishGeometry() {
  const body = new THREE.SphereGeometry(0.2, 12, 8).scale(1, 0.46, 0.26);
  const tail = new THREE.ConeGeometry(0.11, 0.17, 4)
    .rotateZ(-Math.PI / 2)
    .scale(1, 1, 0.2)
    .translate(-0.22, 0, 0);
  return mergeGeometries([body, tail]);
}
