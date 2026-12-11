import * as THREE from "three";

export const SCALE = 0.05;

export const maps = {
  forest: { id: "forest", name: "Crystal Forest", width: 2400, height: 1500, sky: 0x4d6e5c, ground: 0x0a2816, road: 0xc6a15a },
  swamp: { id: "swamp", name: "Glitter Swamp", width: 2200, height: 1400, sky: 0x6d7a48, ground: 0x3d4a2c, road: 0x8a6a42 },
  glitterforest: { id: "glitterforest", name: "Glitter Forest", width: 1800, height: 1200, sky: 0x7eab78, ground: 0x163e2e, road: 0xe6c56a },
  ocean: { id: "ocean", name: "Light Ocean", width: 3000, height: 1600, sky: 0xf0d7a4, ground: 0xe7c98a, road: 0xd7b56a },
  sun: { id: "sun", name: "Sun City", width: 2400, height: 1400, sky: 0xf6b15a, ground: 0xc45a1a, road: 0xf3d7a2 },
  kingdom: { id: "kingdom", name: "Ocean Kingdom", width: 1600, height: 1200, sky: 0x1478a0, ground: 0x0d4e72, road: 0xd9c4a0 },
};

export const nodes = {
  forest: { map: "forest", x: 420, y: 760 },
  "forest-after": { map: "forest", x: 980, y: 700 },
  "forest-return": { map: "forest", x: 520, y: 820 },
  "forest-healed": { map: "forest", x: 680, y: 760 },
  "forest-dust": { map: "forest", x: 1280, y: 640 },
  "forest-dusted": { map: "forest", x: 1680, y: 760 },
  "ice-elves": { map: "forest", x: 860, y: 480 },
  "home-saved": { map: "forest", x: 1120, y: 460 },
  "ice-kingdom": { map: "forest", x: 1120, y: 520 },
  "human-door": { map: "forest", x: 560, y: 380 },
  swamp: { map: "swamp", x: 360, y: 720 },
  "frog-swamp": { map: "swamp", x: 900, y: 620 },
  "swamp-return": { map: "swamp", x: 480, y: 980 },
  "swamp-tricksters": { map: "swamp", x: 1300, y: 680 },
  "swamp-cheer": { map: "swamp", x: 1760, y: 760 },
  "false-foxy": { map: "swamp", x: 1100, y: 460 },
  "glitter-forest": { map: "glitterforest", x: 980, y: 640 },
  shore: { map: "ocean", x: 420, y: 420 },
  carry: { map: "ocean", x: 1400, y: 860 },
  directions: { map: "ocean", x: 2384, y: 1280 },
  frog: { map: "ocean", x: 760, y: 300 },
  "mermaid-again": { map: "ocean", x: 1080, y: 640 },
  signs: { map: "ocean", x: 340, y: 1080 },
  kingdom: { map: "kingdom", x: 860, y: 640 },
  "sun-city": { map: "sun", x: 420, y: 700 },
  "sun-alley": { map: "sun", x: 1180, y: 640 },
  "sun-clear": { map: "sun", x: 1960, y: 760 },
  "sun-tricked": { map: "sun", x: 1560, y: 920 },
};

export const homeStart = { map: "forest", x: 160, y: 860 };

const roads = {
  forest: [[80, 900, 420, 760], [420, 760, 980, 700], [980, 700, 1680, 760], [860, 700, 860, 460], [860, 460, 560, 380]],
  swamp: [[120, 760, 360, 720], [360, 720, 1100, 500], [1100, 500, 1760, 760]],
  glitterforest: [[200, 700, 980, 640], [980, 640, 1500, 760]],
  ocean: [[260, 520, 420, 430], [420, 430, 1400, 860], [1400, 860, 2900, 1500]],
  sun: [[80, 720, 2200, 720]],
  kingdom: [[280, 640, 1320, 640]],
};

export function xz(x, y) {
  return { x: x * SCALE, z: y * SCALE };
}

function mulberry32(seed) {
  let a = seed;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lambert(color) {
  return new THREE.MeshLambertMaterial({ color });
}

export const shoreLine = 1280;

function terrainHeight(map, worldX, worldZ) {
  const x = worldX - (map.width * SCALE) / 2;
  const y = (map.height * SCALE) / 2 - worldZ;
  let h = Math.sin(x * 0.22) * Math.cos(y * 0.18) * 0.42;
  if (map.id === "sun" || map.id === "kingdom") h *= 0.2;
  if (map.id === "ocean") {
    const inland = shoreLine * SCALE - worldZ;
    if (inland < -1) return -0.42;
    if (inland < 10) return Math.max(-0.42, h * 0.35 * (inland / 10) ** 2);
    h *= 0.5;
  }
  return Math.max(-0.04, h);
}

export function trailNudgeAt(worldX, worldZ, paved) {
  if (paved) return Math.sin(worldX * 0.31 + worldZ * 0.22) * 0.12;
  return Math.sin(worldX * 0.38 + worldZ * 0.27) * 0.62 + Math.sin(worldZ * 0.86 + worldX * 0.12) * 0.22;
}

export function approachFor(sceneId) {
  const node = nodes[sceneId];
  const segments = roads[node.map] || [];
  let best = null;
  let bestDist = Infinity;
  segments.forEach(([x1, y1, x2, y2]) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    const len = Math.sqrt(len2);
    const t = Math.max(0, Math.min(1, ((node.x - x1) * dx + (node.y - y1) * dy) / len2));
    const d = Math.hypot(x1 + dx * t - node.x, y1 + dy * t - node.y);
    if (d < bestDist - 8 || (Math.abs(d - bestDist) <= 8 && t > (best ? best.t : 0))) {
      bestDist = d;
      best = { dx, dy, len, t };
    }
  });
  if (!best || bestDist > 180) return { x: node.x - 220, y: node.y };
  const ux = best.dx / best.len;
  const uy = best.dy / best.len;
  const dist = Math.min(360, Math.max(170, best.t * best.len * 0.8 || 220));
  return { x: node.x - ux * dist, y: node.y - uy * dist };
}

function addRibbon(group, samples, widthOf, color, lift) {
  const positions = [];
  const indices = [];
  samples.forEach((sample, index) => {
    const prev = samples[Math.max(0, index - 1)];
    const next = samples[Math.min(samples.length - 1, index + 1)];
    let tx = next.x - prev.x;
    let tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    tx /= len;
    tz /= len;
    const half = widthOf(sample) * 0.5;
    positions.push(sample.x - tz * half, sample.y + lift, sample.z + tx * half);
    positions.push(sample.x + tz * half, sample.y + lift, sample.z - tx * half);
    if (index < samples.length - 1) {
      const a = index * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const material = new THREE.MeshBasicMaterial({
    color,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  group.add(new THREE.Mesh(geo, material));
}

function samePoint(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z) < 0.35;
}

function roadChains(mapId) {
  const unused = (roads[mapId] || []).map(([x1, y1, x2, y2]) => [xz(x1, y1), xz(x2, y2)]);
  const chains = [];
  while (unused.length) {
    const [a, b] = unused.pop();
    const chain = [a, b];
    let grew = true;
    while (grew) {
      grew = false;
      for (let i = 0; i < unused.length; i += 1) {
        const [c, d] = unused[i];
        const start = chain[0];
        const end = chain[chain.length - 1];
        if (samePoint(c, end)) chain.push(d);
        else if (samePoint(d, end)) chain.push(c);
        else if (samePoint(c, start)) chain.unshift(d);
        else if (samePoint(d, start)) chain.unshift(c);
        else continue;
        unused.splice(i, 1);
        grew = true;
        break;
      }
    }
    chains.push(chain);
  }
  return chains;
}

function chainSamples(chain, map, paved) {
  const radius = paved ? 1.1 : 2.4;
  const points = [];
  const pushLine = (from, to) => {
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const len = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(len / 0.7));
    for (let i = 0; i <= steps; i += 1) points.push({ x: from.x + dx * (i / steps), z: from.z + dz * (i / steps) });
  };
  const pushCurve = (from, corner, to) => {
    const steps = 8;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const u = 1 - t;
      points.push({
        x: u * u * from.x + 2 * u * t * corner.x + t * t * to.x,
        z: u * u * from.z + 2 * u * t * corner.z + t * t * to.z,
      });
    }
  };
  for (let i = 0; i < chain.length - 1; i += 1) {
    const a = chain[i];
    const b = chain[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 0.001;
    const next = chain[i + 2];
    if (!next) {
      pushLine(i === 0 ? a : points[points.length - 1] || a, b);
      break;
    }
    const cut = Math.min(radius, len * 0.42, Math.hypot(next.x - b.x, next.z - b.z) * 0.42);
    const before = { x: b.x - (dx / len) * cut, z: b.z - (dz / len) * cut };
    const nx = next.x - b.x;
    const nz = next.z - b.z;
    const nlen = Math.hypot(nx, nz) || 0.001;
    const after = { x: b.x + (nx / nlen) * cut, z: b.z + (nz / nlen) * cut };
    const start = i === 0 ? a : points[points.length - 1];
    pushLine(start, before);
    pushCurve(before, b, after);
  }
  return points.map((point, index) => {
    const nudge = trailNudgeAt(point.x, point.z, paved);
    const prev = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    let tx = next.x - prev.x;
    let tz = next.z - prev.z;
    const mag = Math.hypot(tx, tz) || 1;
    tx /= mag;
    tz /= mag;
    const x = point.x + tz * nudge;
    const z = point.z - tx * nudge;
    const width = paved ? 2.35 : 1.85 + Math.sin(index * 0.35) * 0.18;
    return { x, z, y: terrainHeight(map, x, z) + 0.12, width };
  });
}

function addRoad(group, map) {
  const paved = map.id === "sun" || map.id === "kingdom";
  const shoulder = map.id === "ocean" ? 0xc6a56e : paved ? 0xc4a06a : 0x5a3e2c;
  const tread = map.id === "ocean" ? 0xe4c898 : map.road;
  roadChains(map.id).forEach((chain) => {
    const samples = chainSamples(chain, map, paved);
    if (samples.length < 2) return;
    addRibbon(group, samples, (sample) => sample.width + 0.55, shoulder, 0);
    addRibbon(group, samples, (sample) => sample.width, tread, 0.03);
  });
}

function makeTree(scale, glitter) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09 * scale, 0.16 * scale, 1.05 * scale, 6),
    lambert(0x5c3b22),
  );
  trunk.position.y = 0.52 * scale;
  const color = glitter ? 0x7dba62 : 0x1f6a3c;
  const crowns = [0.78, 0.58, 0.36].map((radius, index) => {
    const layer = new THREE.Mesh(
      new THREE.ConeGeometry(radius * scale, 0.62 * scale, 8),
      lambert(index === 2 ? (glitter ? 0xd7f0a8 : 0x2f8a4e) : color).clone(),
    );
    layer.position.y = (1.05 + index * 0.36) * scale;
    return layer;
  });
  group.add(trunk, ...crowns);
  group.userData.crowns = crowns;
  return group;
}

function makeSwampTree(scale) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07 * scale, 0.16 * scale, 1.35 * scale, 6),
    lambert(0x4a3424),
  );
  trunk.position.y = 0.68 * scale;
  trunk.rotation.z = 0.18;
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.72 * scale, 8, 6), lambert(0x3f6a34));
  canopy.position.set(0.18 * scale, 1.35 * scale, 0);
  canopy.scale.y = 0.5;
  group.add(trunk, canopy);
  for (let i = 0; i < 5; i += 1) {
    const vine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018 * scale, 0.012 * scale, 0.75 * scale, 4),
      lambert(i % 2 ? 0x8fbf62 : 0x5c7a32),
    );
    vine.position.set((i - 2) * 0.16 * scale, 0.95 * scale, (i % 2) * 0.08 * scale);
    group.add(vine);
  }
  return group;
}

function makeSwampGrass(scale) {
  const group = new THREE.Group();
  for (let i = 0; i < 5; i += 1) {
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.05 * scale, 0.55 * scale, 3), lambert(0x7a9a48));
    blade.position.set((i - 2) * 0.08 * scale, 0.26 * scale, (i % 2) * 0.05);
    blade.rotation.z = (i - 2) * 0.18;
    group.add(blade);
  }
  return group;
}

function makeKelp(scale) {
  const group = new THREE.Group();
  for (let i = 0; i < 4; i += 1) {
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03 * scale, 0.05 * scale, 1.5 * scale, 5),
      lambert(i % 2 ? 0x2f8a4e : 0x1f6a3c),
    );
    stalk.position.set((i - 1.5) * 0.14, 0.75 * scale, 0);
    stalk.rotation.z = (i - 1.5) * 0.2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 6, 4), lambert(0x8fbf62));
    leaf.scale.set(1.6, 0.35, 0.45);
    leaf.position.y = 0.72 * scale;
    stalk.add(leaf);
    group.add(stalk);
  }
  return group;
}

function makeSunMark(size) {
  const mark = new THREE.Group();
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.42 * size, 18),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0, side: THREE.DoubleSide }),
  );
  mark.add(disc);
  for (let i = 0; i < 10; i += 1) {
    const ray = new THREE.Mesh(
      new THREE.BoxGeometry(0.07 * size, 0.32 * size, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xffc14a }),
    );
    const angle = (i / 10) * Math.PI * 2;
    ray.position.set(Math.cos(angle) * 0.62 * size, Math.sin(angle) * 0.62 * size, 0);
    ray.rotation.z = angle + Math.PI / 2;
    mark.add(ray);
  }
  return mark;
}

function makeBush(scale, color) {
  const group = new THREE.Group();
  const material = lambert(color);
  [[0, 0.32, 0, 0.34], [-0.22, 0.2, 0.06, 0.24], [0.18, 0.18, -0.08, 0.22]].forEach(([x, y, z, radius]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(radius * scale, 8, 6), material);
    puff.position.set(x * scale, y * scale, z * scale);
    group.add(puff);
  });
  return group;
}

function makeRock(scale) {
  const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26 * scale, 0), lambert(0x8d8478));
  mesh.position.y = 0.1 * scale;
  mesh.scale.y = 0.62;
  return mesh;
}

function makeFlower(color) {
  const group = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 4), lambert(0x2f6b3c));
  stem.position.y = 0.11;
  const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 6), lambert(color));
  bloom.position.y = 0.24;
  group.add(stem, bloom);
  return group;
}

function makeReeds() {
  const group = new THREE.Group();
  for (let i = 0; i < 4; i += 1) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.72, 4), lambert(0x6a8f45));
    stem.position.set((i - 1.5) * 0.09, 0.36, 0);
    stem.rotation.z = (i - 1.5) * 0.15;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), lambert(0xe6d2a2));
    tip.position.y = 0.38;
    stem.add(tip);
    group.add(stem);
  }
  return group;
}

function onRoad(mapId, x, z) {
  const px = x / SCALE;
  const py = z / SCALE;
  return (roads[mapId] || []).some(([x1, y1, x2, y2]) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
    const margin = mapId === "kingdom" ? 240 : 120;
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)) < margin;
  });
}

function addGlitter(group, count, color, size, seed, width, depth, yMin, ySpan) {
  const positions = new Float32Array(count * 3);
  const base = new Float32Array(count);
  const rand = mulberry32(seed);
  for (let i = 0; i < count; i += 1) {
    const y = yMin + rand() * ySpan;
    positions[i * 3] = rand() * width;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = rand() * depth;
    base[i] = y;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    color,
    size,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  }));
  points.userData.base = base;
  group.add(points);
  return points;
}

function addGrass(group, map, color, count, seed) {
  const mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.08, 0.46, 3), lambert(color), count);
  const dummy = new THREE.Object3D();
  const rand = mulberry32(seed);
  const width = map.width * SCALE;
  const depth = map.id === "ocean" ? 1180 * SCALE : map.height * SCALE;
  for (let i = 0; i < count; i += 1) {
    let x = rand() * width;
    let z = rand() * depth;
    for (let attempt = 0; attempt < 4 && onRoad(map.id, x, z); attempt += 1) {
      x = rand() * width;
      z = rand() * depth;
    }
    const hidden = onRoad(map.id, x, z);
    dummy.position.set(x, terrainHeight(map, x, z) + 0.12, z);
    dummy.rotation.y = rand() * Math.PI * 2;
    const size = hidden ? 0 : 0.7 + rand() * 1.5;
    dummy.scale.set(size, hidden ? 0 : 0.55 + rand() * 1.4, size);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  group.add(mesh);
}

function addDisc(group, x, y, rx, rz, color, lift) {
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(1, 16), lambert(color));
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(rx, rz, 1);
  const point = xz(x, y);
  mesh.position.set(point.x, lift + (placeMap ? terrainHeight(placeMap, point.x, point.z) : 0), point.z);
  group.add(mesh);
}

function makeCrystal(scale, color) {
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.38 * scale), lambert(color));
  mesh.position.y = 0.45 * scale;
  return mesh;
}

function makeSproutCrystal(scale, color) {
  const group = new THREE.Group();
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 7, 5), lambert(0x2a3a28));
  mound.scale.y = 0.38;
  mound.position.y = 0.02 * scale;
  group.add(mound);
  const shardMat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < 3; i += 1) {
    const height = (0.55 + (i % 2) * 0.28) * scale;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.09 * scale, height, 5), shardMat);
    shard.position.set((i - 1) * 0.12 * scale, height * 0.38, (i === 1 ? 0.06 : -0.02) * scale);
    shard.rotation.z = (i - 1) * 0.28;
    shard.rotation.x = (i - 1) * 0.08;
    group.add(shard);
  }
  return group;
}

function makePerson(options) {
  const group = new THREE.Group();
  const scale = options.scale || 1;
  group.scale.set(options.elf ? scale * 0.82 : scale, options.elf ? scale * 1.18 : scale, options.elf ? scale * 0.82 : scale);
  const robeMat = lambert(options.robe);
  const skin = lambert(options.skin || 0xf0c9a8);
  const hairMat = lambert(options.hair || 0x3a2a22);
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.9, 10), robeMat);
  robe.position.y = 0.48;
  robe.name = "robe";
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), skin);
  head.position.y = 1.12;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), hairMat);
  hair.name = "hair";
  if (options.hairStyle === "point") {
    hair.scale.set(0.62, 0.85, 0.62);
    hair.position.y = 1.34;
  } else if (options.hairStyle === "wild") {
    hair.scale.set(1.15, 0.7, 1.05);
    hair.position.y = 1.28;
  } else {
    hair.scale.set(1.02, 0.48, 1.02);
    hair.position.y = 1.26;
  }
  const locks = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.1), hairMat);
  locks.position.set(0, 0.98, -0.16);
  locks.name = "locks";
  locks.visible = options.hairStyle === "long";
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), lambert(0x2a2118));
  eye.position.set(-0.08, 1.14, 0.18);
  const eye2 = eye.clone();
  eye2.position.x = 0.08;
  const arms = new THREE.Group();
  arms.name = "arms";
  arms.position.y = 0.92;
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.46, 6), robeMat);
    arm.position.set(side * 0.34, -0.16, 0);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), skin);
    hand.position.set(side * 0.34, -0.4, 0.02);
    arms.add(arm, hand);
  });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 8), skin);
  neck.position.y = 0.98;
  group.add(robe, neck, head, hair, locks, eye, eye2, arms);
  if (options.ears || options.elf) {
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(
        new THREE.ConeGeometry(options.elf ? 0.045 : 0.05, options.elf ? 0.42 : 0.2, 4),
        skin,
      );
      ear.position.set(side * (options.elf ? 0.16 : 0.2), options.elf ? 1.42 : 1.28, 0);
      ear.rotation.z = side * (options.elf ? -0.15 : -0.4);
      group.add(ear);
    });
  }
  if (options.crown) {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.1, 5), lambert(0xf2d48a));
    crown.position.y = 1.4;
    group.add(crown);
  }
  if (options.leaf) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lambert(0x3e8f45));
    leaf.scale.set(1.7, 0.35, 0.7);
    leaf.position.y = 1.4;
    group.add(leaf);
  }
  if (options.wings) {
    const wingMat = new THREE.MeshLambertMaterial({ color: 0xfff4d2, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.CircleGeometry(0.32, 3), wingMat);
      wing.position.set(0, 0.95, side * 0.22);
      wing.rotation.y = side * 0.8;
      group.add(wing);
    });
  }
  if (options.staff) {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 5), lambert(0x6b4423));
    staff.position.set(0.46, 0.72, 0.05);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.1),
      lambert(options.staff === "ice" ? 0xe7f6ff : options.staff === "sun" ? 0xffe08a : options.staff === "water" ? 0x7ec8ea : 0x2f8a4e),
    );
    gem.position.y = 0.78;
    staff.add(gem);
    group.add(staff);
  }
  if (options.sun) {
    const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), lambert(0xfff6c8));
    emblem.position.set(0, 0.62, 0.3);
    group.add(emblem);
  }
  return group;
}

function makeMermaid() {
  const group = new THREE.Group();
  group.scale.setScalar(1.28);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.15, 0.9, 8), lambert(0x2a86b0));
  tail.rotation.z = Math.PI / 2;
  tail.position.set(0.46, 0.2, 0);
  const fluke = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), lambert(0xb7ecf6));
  fluke.scale.set(1.55, 0.28, 0.85);
  fluke.position.set(1.02, 0.2, 0);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.4, 8), lambert(0xf2d48a));
  torso.position.set(0.02, 0.5, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), lambert(0xf0c2a0));
  head.position.set(0.0, 0.8, 0.02);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), lambert(0xc4477a));
  hair.scale.set(1.05, 1.35, 0.95);
  hair.position.set(-0.02, 0.86, -0.02);
  const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 5), lambert(0xc4477a));
  lock.position.set(0.04, 0.58, -0.1);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.07, 5), lambert(0xf2d48a));
  crown.position.set(0.0, 0.98, 0);
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.3, 5), lambert(0xf0c2a0));
    arm.position.set(0.06, 0.48, side * 0.18);
    arm.rotation.z = side * 0.9;
    arm.rotation.x = side * 0.35;
    group.add(arm);
  });
  group.add(tail, fluke, torso, head, hair, lock, crown);
  return group;
}

function makeFrog() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), lambert(0x6ea84a));
  body.scale.y = 0.65;
  body.position.y = 0.18;
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), lambert(0xf7f3ea));
  eye.position.set(-0.1, 0.32, 0.12);
  const eye2 = eye.clone();
  eye2.position.x = 0.1;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.08, 5), lambert(0xf2d48a));
  crown.position.y = 0.42;
  group.add(body, eye, eye2, crown);
  return group;
}

function makeFox() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.4, 4, 8), lambert(0xe07a32));
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.28;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lambert(0xe07a32));
  head.position.set(0.32, 0.38, 0);
  const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), lambert(0xe07a32));
  ear.position.set(0.34, 0.56, 0.08);
  const ear2 = ear.clone();
  ear2.position.z = -0.08;
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.4, 6), lambert(0xe07a32));
  tail.rotation.z = Math.PI / 2.4;
  tail.position.set(-0.4, 0.4, 0);
  group.add(body, head, ear, ear2, tail);
  return group;
}

function makeDragon() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), lambert(0xd4654a));
  body.scale.set(1.5, 0.7, 0.85);
  body.position.y = 0.36;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), lambert(0xd4654a));
  head.position.set(0.48, 0.5, 0);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 4), lambert(0xf2d48a));
  horn.position.set(0.42, 0.7, 0.08);
  const horn2 = horn.clone();
  horn2.position.z = -0.08;
  const wingMat = new THREE.MeshLambertMaterial({ color: 0xf0a070, side: THREE.DoubleSide });
  const wing = new THREE.Mesh(new THREE.CircleGeometry(0.36, 3), wingMat);
  wing.position.set(0, 0.55, 0.32);
  const wing2 = wing.clone();
  wing2.position.z = -0.32;
  group.add(body, head, horn, horn2, wing, wing2);
  return group;
}

function addArms(group, sleeve, y) {
  const arms = new THREE.Group();
  arms.name = "arms";
  arms.position.y = y;
  const skin = lambert(0xf0c9a8);
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.4, 6), sleeve);
    arm.position.set(side * 0.32, -0.12, 0);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), skin);
    hand.position.set(side * 0.32, -0.34, 0.02);
    arms.add(arm, hand);
  });
  group.add(arms);
}

function addFace(group, y) {
  const skin = lambert(0xf0c9a8);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skin);
  head.position.y = y;
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), lambert(0x2a2118));
  eye.position.set(-0.07, y + 0.02, 0.16);
  const eye2 = eye.clone();
  eye2.position.x = 0.07;
  group.add(head, eye, eye2);
}

function makePrincess() {
  const group = new THREE.Group();
  const gown = lambert(0xf4c6d8);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.62, 1.02, 12), gown);
  skirt.position.y = 0.52;
  const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 8), lambert(0xfff4f7));
  bodice.position.y = 0.98;
  addFace(group, 1.22);
  const hairMat = lambert(0xc48a3a);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), hairMat);
  hair.scale.set(1.05, 0.55, 1.05);
  hair.position.y = 1.36;
  const locks = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.1), hairMat);
  locks.position.set(0, 1.02, -0.16);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.08, 6), lambert(0xf2d48a));
  crown.position.y = 1.5;
  for (let i = 0; i < 5; i += 1) {
    const point = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 4), lambert(0xf2d48a));
    const angle = (i / 5) * Math.PI * 2;
    point.position.set(Math.cos(angle) * 0.12, 1.58, Math.sin(angle) * 0.12);
    group.add(point);
  }
  addArms(group, gown, 1.02);
  group.add(skirt, bodice, hair, locks, crown);
  group.userData.accent = gown;
  return group;
}

function makeWarrior() {
  const group = new THREE.Group();
  const night = lambert(0x2f4f86);
  const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.72, 8), night);
  tunic.position.y = 0.48;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.08, 8), lambert(0x1d335c));
  belt.position.y = 0.72;
  addFace(group, 1.12);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 8), night);
  cap.position.y = 1.42;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 10), night);
  brim.position.y = 1.28;
  const cloak = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), lambert(0x3d63a8));
  cloak.scale.set(1.3, 0.9, 0.35);
  cloak.position.set(0, 0.85, -0.16);
  const starMat = lambert(0xfff3c4);
  [[0, 0.55, 0.28], [0.1, 0.38, 0.26], [-0.08, 0.72, 0.22], [0.02, 0.9, -0.28], [-0.1, 0.7, -0.26]].forEach(([x, y, z]) => {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.045), starMat);
    star.scale.y = 1.35;
    star.position.set(x, y, z);
    group.add(star);
  });
  const shield = new THREE.Mesh(new THREE.CircleGeometry(0.22, 8), lambert(0x243e72));
  shield.position.set(-0.34, 0.7, -0.08);
  const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), starMat);
  boss.position.set(-0.34, 0.7, 0.02);
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.35, 5), lambert(0x6b4423));
  spear.position.set(0.4, 0.7, -0.06);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 4), lambert(0xd7d2c4));
  tip.position.y = 0.74;
  spear.add(tip);
  addArms(group, night, 0.92);
  group.add(tunic, belt, cap, brim, cloak, shield, boss, spear);
  return group;
}

function makeWizard() {
  const group = new THREE.Group();
  const robeMat = lambert(0x2c2658);
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.46, 1.05, 10), robeMat);
  robe.position.y = 0.52;
  addFace(group, 1.18);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 6), lambert(0xe4ddd0));
  beard.position.set(0, 1.02, 0.08);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 8), robeMat);
  hat.position.y = 1.62;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 10), robeMat);
  brim.position.y = 1.34;
  const band = lambert(0xe2b83a);
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 8), band);
  hatBand.position.y = 1.4;
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 5), lambert(0x6b4423));
  staff.position.set(0.42, 0.72, -0.04);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), band);
  gem.position.y = 0.78;
  staff.add(gem);
  addArms(group, robeMat, 0.98);
  group.add(robe, beard, hat, brim, hatBand, staff);
  group.userData.accent = band;
  return group;
}

function makeFlowerHero() {
  const group = new THREE.Group();
  const crystal = lambert(0xd7c4ff);
  const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 8), lambert(0xf7c6d8));
  bodice.position.y = 0.78;
  const petalColors = [0xf4d35e, 0xe7a0c4, 0xfff6c8, 0xf2b6d8];
  for (let i = 0; i < 6; i += 1) {
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), lambert(petalColors[i % petalColors.length]));
    const angle = (i / 6) * Math.PI * 2;
    petal.scale.set(1.1, 0.45, 0.7);
    petal.position.set(Math.cos(angle) * 0.28, 0.32, Math.sin(angle) * 0.28);
    group.add(petal);
  }
  addFace(group, 1.16);
  const hairMat = lambert(0x6a3a58);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), hairMat);
  hair.scale.set(1.05, 0.5, 1.05);
  hair.position.y = 1.3;
  const locks = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.08), hairMat);
  locks.position.set(0, 1.02, -0.14);
  [[-0.12, 1.46, 0.06, 0xf4d35e], [0.1, 1.48, 0, 0xe7a0c4], [0, 1.5, -0.08, 0xfff6c8]].forEach(([x, y, z, color]) => {
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), lambert(color));
    bloom.position.set(x, y, z);
    group.add(bloom);
  });
  const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), crystal);
  shard.position.set(0, 0.82, -0.16);
  const shard2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), crystal);
  shard2.position.set(0.12, 0.95, 0.14);
  const shard3 = shard2.clone();
  shard3.position.x = -0.12;
  addArms(group, lambert(0xf7c6d8), 0.96);
  group.add(bodice, hair, locks, shard, shard2, shard3);
  group.userData.accent = crystal;
  return group;
}

function makeCreature() {
  const group = new THREE.Group();
  const skin = lambert(0x78a056);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), skin);
  body.scale.set(1.2, 0.82, 0.95);
  body.position.y = 0.34;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), skin);
  head.position.y = 0.68;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 5), skin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.66, 0.16);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.05), lambert(0x2a2118));
  brow.position.set(0, 0.78, 0.12);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), skin);
    ear.position.set(side * 0.16, 0.8, 0);
    ear.rotation.z = side * -0.55;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.2, 5), skin);
    leg.position.set(side * 0.09, 0.1, 0);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.038, 0.2, 5), skin);
    arm.position.set(side * 0.26, 0.4, 0.02);
    arm.rotation.z = side * 0.65;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), lambert(0x2a2118));
    eye.position.set(side * 0.06, 0.72, 0.14);
    group.add(ear, leg, arm, eye);
  });
  const club = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.26, 5), lambert(0x6b4423));
  club.position.set(0.32, 0.24, 0.06);
  club.rotation.z = -0.45;
  group.add(body, head, nose, brow, club);
  return group;
}

let placeMap = null;

function place(group, object, x, y) {
  const point = xz(x, y);
  object.position.x = point.x;
  object.position.z = point.z;
  if (placeMap) object.position.y += terrainHeight(placeMap, point.x, point.z);
  group.add(object);
  return object;
}

function scatter(map, count, pad, seed) {
  const rand = mulberry32(seed);
  const items = [];
  for (let i = 0; i < count; i += 1) {
    let x = pad + rand() * (map.width - pad * 2);
    let y = pad + rand() * (map.height - pad * 2);
    for (let attempt = 0; attempt < 8 && onRoad(map.id, x * SCALE, y * SCALE); attempt += 1) {
      x = pad + rand() * (map.width - pad * 2);
      y = pad + rand() * (map.height - pad * 2);
    }
    if (onRoad(map.id, x * SCALE, y * SCALE)) continue;
    items.push({ x, y, s: 0.75 + rand() * 0.7 });
  }
  return items;
}

function addCityWalls(group, map) {
  const stone = lambert(0xf3ddb4);
  const cap = lambert(0xc45a1a);
  const addRun = (x1, y1, x2, y2) => {
    const length = Math.hypot(x2 - x1, y2 - y1) * SCALE;
    if (length < 0.4) return;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 2.15, 0.42), stone);
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const point = xz(midX, midY);
    wall.position.set(point.x, 1.08 + terrainHeight(map, point.x, point.z), point.z);
    wall.rotation.y = Math.atan2(-(y2 - y1), x2 - x1);
    const top = new THREE.Mesh(new THREE.BoxGeometry(length, 0.22, 0.52), cap);
    top.position.y = 1.15;
    wall.add(top);
    group.add(wall);
  };
  const addTower = (x, y) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 3.4, 6), stone);
    const point = xz(x, y);
    tower.position.set(point.x, 1.7 + terrainHeight(map, point.x, point.z), point.z);
    const sunMark = makeSunMark(0.42);
    sunMark.position.y = 1.9;
    tower.add(sunMark);
    group.add(tower);
  };
  const addGate = (x, y, yaw) => {
    const gate = new THREE.Group();
    [-1.7, 1.7].forEach((side) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.3, 0.55), stone);
      pillar.position.set(side, 1.65, 0);
      gate.add(pillar);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.42, 0.55), cap);
    lintel.position.y = 3.25;
    const sunMark = makeSunMark(0.5);
    sunMark.position.set(0, 3.75, 0.32);
    gate.add(lintel, sunMark);
    place(group, gate, x, y);
    gate.rotation.y = yaw;
  };
  addRun(160, 240, 2260, 240);
  addRun(160, 1180, 2260, 1180);
  addRun(160, 240, 160, 620);
  addRun(160, 840, 160, 1180);
  addRun(2260, 240, 2260, 620);
  addRun(2260, 840, 2260, 1180);
  [[160, 240], [2260, 240], [160, 1180], [2260, 1180]].forEach(([x, y]) => addTower(x, y));
  addGate(160, 730, Math.PI / 2);
  addGate(2260, 730, -Math.PI / 2);
}

function addHorizon(group, mapId) {
  const map = maps[mapId];
  const width = map.width * SCALE;
  const depth = map.height * SCALE;
  const reach = 90;
  const edges = {
    forest: { east: 0x3d4a2c, west: 0x0c3320, north: 0x0c3320, south: 0x0c3320 },
    swamp: { east: 0x12749a, west: 0x0c3320, north: 0x163e2e, south: 0x314222 },
    ocean: { east: 0x0d4e72, west: 0x3d4a2c, north: 0xc45a1a, south: 0x0d4e72 },
    sun: { east: 0x0c3320, west: 0xe7c98a, north: 0xb85a22, south: 0xb85a22 },
    kingdom: { east: 0x08324c, west: 0x12749a, north: 0x08324c, south: 0x08324c },
    glitterforest: { east: 0x163e2e, west: 0x3d4a2c, north: 0x163e2e, south: 0x163e2e },
  }[mapId];
  const placeStrip = (dir, color) => {
    const wide = dir === "east" || dir === "west";
    const geo = new THREE.PlaneGeometry(wide ? reach : width + reach * 2, wide ? depth + reach * 2 : reach);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }));
    if (dir === "east") mesh.position.set(width + reach / 2, 0.06, depth / 2);
    if (dir === "west") mesh.position.set(-reach / 2, 0.06, depth / 2);
    if (dir === "north") mesh.position.set(width / 2, 0.06, -reach / 2);
    if (dir === "south") mesh.position.set(width / 2, 0.06, depth + reach / 2);
    group.add(mesh);
  };
  placeStrip("east", edges.east);
  placeStrip("west", edges.west);
  placeStrip("north", edges.north);
  placeStrip("south", edges.south);
  const distant = (x, z, mesh) => {
    mesh.position.set(x, terrainHeight(map, x, z), z);
    group.add(mesh);
  };
  const kind = {
    forest: "swamp",
    swamp: "ocean",
    ocean: "kingdom",
    sun: "forest",
    kingdom: "ocean",
    glitterforest: "swamp",
  }[mapId];
  const beyond = {
    east: [[width + 16, depth * 0.38], [width + 28, depth * 0.58], [width + 20, depth * 0.72]],
    west: [[-14, depth * 0.42], [-22, depth * 0.64]],
  };
  const prop = (name, index) => {
    if (name === "swamp") return index % 2 ? makeSwampTree(1.5) : makeReeds();
    if (name === "ocean") return makeCrystal(0.9, 0xf7fbff);
    if (name === "forest") return makeTree(1.7 + (index % 2) * 0.4, false);
    if (name === "kingdom") return index % 2 ? makeKelp(1.5) : makeCrystal(0.7, 0xfff6c8);
    return makeTree(1.5, true);
  };
  beyond.east.forEach(([x, z], index) => distant(x, z, prop(kind, index)));
  const westKind = {
    forest: "forest",
    swamp: "forest",
    ocean: "swamp",
    sun: "ocean",
    kingdom: "ocean",
    glitterforest: "forest",
  }[mapId];
  beyond.west.forEach(([x, z], index) => distant(x, z, prop(westKind, index)));
}

function buildPlace(mapId) {
  const map = maps[mapId];
  placeMap = map;
  const group = new THREE.Group();
  const crowns = [];
  const width = map.width * SCALE;
  const depth = map.height * SCALE;
  let groundMaterial;

  if (mapId === "forest") {
    groundMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uGreen: { value: new THREE.Color(0x0a2816) },
        uIce: { value: new THREE.Color(0xd7e7f0) },
        uCenter: { value: new THREE.Vector2(0, 0) },
        uRadius: { value: 999 },
        uFrozen: { value: 0 },
      },
      vertexShader: `
        varying vec2 vWorld;
        varying vec3 vNormal;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xz;
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: `
        uniform vec3 uGreen;
        uniform vec3 uIce;
        uniform vec2 uCenter;
        uniform float uRadius;
        uniform float uFrozen;
        varying vec2 vWorld;
        varying vec3 vNormal;
        void main() {
          float dist = distance(vWorld, uCenter);
          float melt = smoothstep(uRadius, uRadius - 6.0, dist);
          float ice = uFrozen * (1.0 - melt);
          float patch = sin(vWorld.x * 0.85) * cos(vWorld.y * 0.7) * 0.5 + 0.5;
          vec3 green = mix(uGreen * 0.7, uGreen * 0.98, patch);
          float light = clamp(dot(normalize(vNormal), normalize(vec3(0.35, 1.0, 0.25))), 0.0, 1.0);
          vec3 color = mix(green, uIce, ice) * (0.62 + light * 0.38);
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });
  } else if (mapId === "ocean") {
    groundMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });
  } else {
    groundMaterial = lambert(map.ground);
  }

  const groundGeo = new THREE.PlaneGeometry(width, depth, 48, 36);
  const groundPos = groundGeo.attributes.position;
  const oceanColors = mapId === "ocean" ? new Float32Array(groundPos.count * 3) : null;
  const sand = new THREE.Color(0xf0d7a4);
  const wet = new THREE.Color(0xcbb892);
  const deep = new THREE.Color(0x0c4e6e);
  for (let i = 0; i < groundPos.count; i += 1) {
    const localX = groundPos.getX(i);
    const localY = groundPos.getY(i);
    const worldX = localX + width / 2;
    const worldZ = -localY + depth / 2;
    groundPos.setZ(i, terrainHeight(map, worldX, worldZ));
    if (oceanColors) {
      const inland = shoreLine * SCALE - worldZ;
      const wetMix = 1 - THREE.MathUtils.smoothstep(inland, 2.2, 9);
      const waterMix = 1 - THREE.MathUtils.smoothstep(inland, -1.2, 2.4);
      const color = sand.clone().lerp(wet, wetMix).lerp(deep, waterMix);
      oceanColors[i * 3] = color.r;
      oceanColors[i * 3 + 1] = color.g;
      oceanColors[i * 3 + 2] = color.b;
    }
  }
  if (oceanColors) groundGeo.setAttribute("color", new THREE.BufferAttribute(oceanColors, 3));
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(width / 2, 0, depth / 2);
  group.add(ground);
  const grassColor = {
    forest: 0x163c24,
    swamp: 0x5c7a32,
    glitterforest: 0x6ea84a,
    ocean: 0xc4a15a,
    sun: 0xc46a28,
    kingdom: 0x146888,
  }[mapId];
  const grassCount = mapId === "forest" ? 2200 : mapId === "ocean" ? 420 : mapId === "sun" ? 0 : 1400;
  addGrass(group, map, grassColor, grassCount, mapId.length * 17);

  addRoad(group, map);
  (roads[mapId] || []).forEach(([x1, y1, x2, y2]) => {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.floor(length / 70));
    const paved = mapId === "sun" || mapId === "kingdom";
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const mag = Math.hypot(dx, dy) || 1;
      const nudge = trailNudgeAt(x * SCALE, y * SCALE, paved) / SCALE;
      [-1, 1].forEach((sign, sideIndex) => {
        const shift = sign * (88 + ((i + sideIndex) % 3) * 18) + nudge;
        const px = x + (dy / mag) * shift;
        const py = y + (-dx / mag) * shift;
        if (mapId === "ocean" && py > shoreLine - 80) return;
        if (mapId === "sun" || mapId === "kingdom") return;
        const kind = (i + sideIndex) % 4;
        if (mapId === "forest") {
          const flank = sign * (168 + ((i + sideIndex) % 3) * 22) + nudge;
          const tx = x + (dy / mag) * flank;
          const ty = y + (-dx / mag) * flank;
          if (Math.hypot(tx - 500, ty - 430) < 200) return;
          if ((i + sideIndex) % 2 === 0) {
            const tree = makeTree(2.05 + ((i + sideIndex) % 3) * 0.32, false);
            place(group, tree, tx, ty);
            crowns.push(...tree.userData.crowns);
          } else if (kind === 1) place(group, makeFlower(sideIndex ? 0xf4d35e : 0xe7a0c4), tx, ty);
          else place(group, makeBush(0.7, 0x1b5c34), tx, ty);
          return;
        }
        if (mapId === "ocean") {
          if (kind === 2) place(group, makeRock(0.4), px, py);
          else place(group, makeBush(0.45, kind % 2 ? 0xd7c48a : 0xc6b070), px, py);
          return;
        }
        if (mapId === "swamp") {
          const flank = sign * (150 + ((i + sideIndex) % 3) * 26) + nudge;
          const tx = x + (dy / mag) * flank;
          const ty = y + (-dx / mag) * flank;
          if ((i + sideIndex) % 3 === 0) place(group, makeSwampTree(1.35 + ((i + sideIndex) % 3) * 0.28), tx, ty);
          else if (kind === 1) place(group, makeReeds(), tx, ty);
          else place(group, makeSwampGrass(1.1 + (i % 2) * 0.35), tx, ty);
          return;
        }
        if (kind === 0) place(group, makeBush(0.5, mapId === "swamp" ? 0x4d6a38 : 0x2f7a48), px, py);
        else if (kind === 1) place(group, makeFlower(sideIndex ? 0xf4d35e : 0xe7a0c4), px, py);
        else if (kind === 2) place(group, makeRock(0.32), px, py);
        else place(group, makeBush(0.32, 0x3c8a52), px, py);
      });
    }
  });

  const extras = { door: null, glitter: null, stars: [], water: null, actors: [], dust: [] };
  const mark = (object, role, slot) => {
    object.userData.actor = role;
    object.userData.slot = slot || 0;
    object.userData.home = object.position.clone();
    object.userData.alpha = 1;
    extras.actors.push(object);
    return object;
  };

  if (mapId === "forest") {
    scatter(map, 18, 40, 5).forEach((patch) => {
      addDisc(group, patch.x, patch.y, 1.4 * patch.s, 0.8 * patch.s, patch.s > 1 ? 0x22643a : 0x143e28, 0.03);
    });
    scatter(map, 40, 70, 11).forEach((tree) => {
      if (Math.hypot(tree.x - 500, tree.y - 430) < 200) return;
      const mesh = makeTree(tree.s, false);
      place(group, mesh, tree.x, tree.y);
      crowns.push(...mesh.userData.crowns);
    });
    scatter(map, 16, 60, 23).forEach((bush) => {
      place(group, makeBush(bush.s, 0x1b5c34), bush.x, bush.y);
    });
    scatter(map, 12, 80, 31).forEach((rock) => {
      place(group, makeRock(rock.s), rock.x, rock.y);
    });
    const flowerColors = [0xf4d35e, 0xe7a0c4, 0xffffff, 0xc9b6ff];
    scatter(map, 48, 30, 37).forEach((flower, index) => {
      place(group, makeFlower(flowerColors[index % flowerColors.length]), flower.x, flower.y);
    });
    scatter(map, 18, 90, 29).forEach((crystal) => {
      place(group, makeSproutCrystal(crystal.s, 0xb48cff), crystal.x, crystal.y);
    });
    place(group, makeSproutCrystal(1.8, 0xd7c4ff), 680, 900);
    [
      [800, 360],
      [920, 430],
      [1040, 400],
    ].forEach(([x, y], index) => {
      mark(place(group, makePerson({
        robe: index === 1 ? 0xc5dbe8 : 0xd7e7f2,
        hair: 0xf7fbff,
        hairStyle: index === 1 ? "long" : "point",
        ears: true,
        staff: "ice",
        skin: 0xe7f2f8,
      }), x, y), "elf", index);
    });
    const door = new THREE.Group();
    [-0.72, 0.72].forEach((x) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.5, 6), new THREE.MeshBasicMaterial({ color: 0xf7e7ff }));
      pillar.position.set(x, 1.15, 0);
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xf7e7ff }));
      cap.position.set(x, 2.35, 0);
      door.add(pillar, cap);
    });
    for (let i = 0; i < 7; i += 1) {
      const stone = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.13),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff6c8 : 0x9ee7ff }),
      );
      const angle = Math.PI * (0.12 + 0.76 * (i / 6));
      stone.position.set(Math.cos(angle) * 0.9, 0.4 + Math.sin(angle) * 1.75, 0);
      door.add(stone);
    }
    const portal = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0.15, side: THREE.DoubleSide }),
    );
    portal.position.y = 1.35;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.07, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
    );
    ring.position.y = 1.35;
    door.add(portal, ring);
    const motes = [];
    for (let i = 0; i < 8; i += 1) {
      const mote = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 6, 6),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff6c8 : 0xe7d4ff }),
      );
      door.add(mote);
      motes.push(mote);
    }
    door.userData.portal = portal;
    door.userData.motes = motes;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.7, 3.6, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xf7e7ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
    );
    beam.position.y = 3.4;
    door.add(beam);
    door.userData.beam = beam;
    door.visible = false;
    door.scale.setScalar(0.08);
    place(group, door, 500, 430);
    const earthElf = mark(place(group, makePerson({ robe: 0x6a8f45, hair: 0x2f5a32, hairStyle: "wild", elf: true, leaf: true, staff: "wood", skin: 0xd7b08a, scale: 1.15 }), 450, 390), "earthElf");
    const forestMira = mark(place(group, makePerson({ robe: 0xc47a4a, hair: 0x4a3428, hairStyle: "long", scale: 1.1 }), 560, 490), "forestMira");
    earthElf.rotation.y = Math.PI / 2;
    forestMira.rotation.y = Math.PI / 2;
    earthElf.visible = false;
    forestMira.visible = false;
    door.userData.companions = [earthElf, forestMira];
    extras.door = door;
  }

  if (mapId === "swamp") {
    scatter(map, 14, 50, 8).forEach((moss) => {
      addDisc(group, moss.x, moss.y, 1.6 * moss.s, 0.9 * moss.s, 0x314a28, 0.03);
    });
    const addPond = (x, y, size) => {
      const pond = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CircleGeometry(1.45 * size, 18), lambert(0x1a3328));
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.04;
      const water = new THREE.Mesh(new THREE.CircleGeometry(1.15 * size, 18), lambert(0x2a6a5c));
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.07;
      const spark = new THREE.Mesh(
        new THREE.CircleGeometry(0.28 * size, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.85 }),
      );
      spark.rotation.x = -Math.PI / 2;
      spark.position.y = 0.09;
      pond.add(rim, water, spark);
      place(group, pond, x, y);
    };
    scatter(map, 24, 90, 17).forEach((pool) => addPond(pool.x, pool.y, pool.s));
    [[280, 640, 1.3], [480, 800, 1.5], [200, 820, 1.15], [520, 560, 1.4], [640, 760, 1.2]].forEach(([x, y, size]) => {
      addPond(x, y, size);
    });
    scatter(map, 36, 40, 19).forEach((reed) => {
      place(group, makeReeds(), reed.x, reed.y);
    });
    scatter(map, 28, 50, 53).forEach((tuft) => {
      place(group, makeSwampGrass(0.9 + tuft.s * 0.5), tuft.x, tuft.y);
    });
    scatter(map, 8, 70, 27).forEach((rock) => {
      place(group, makeRock(rock.s * 0.8), rock.x, rock.y);
    });
    extras.glitter = [
      addGlitter(group, 1800, 0xffe38a, 0.55, 91, width, depth, 0.2, 2.6),
      addGlitter(group, 1100, 0xfff6d0, 0.28, 97, width, depth, 0.15, 1.8),
      addGlitter(group, 700, 0xffb7e0, 0.36, 103, width, depth, 0.4, 2.2),
    ];
    scatter(map, 26, 80, 41).forEach((tree) => {
      place(group, makeSwampTree(1.15 + tree.s * 0.55), tree.x, tree.y);
    });
    [[200, 640], [480, 860], [600, 500], [320, 900], [700, 780], [140, 700]].forEach(([x, y], index) => {
      place(group, makeSwampTree(1.4 + (index % 3) * 0.25), x, y);
    });
    const prince = mark(place(group, makePerson({ robe: 0xf4e2b8, hair: 0x6b4423, crown: true }), 980, 600), "prince");
    prince.visible = false;
    const kissFrog = mark(place(group, makeFrog(), 980, 600), "kissFrog");
    kissFrog.visible = false;
    mark(place(group, makeDragon(), 1180, 430), "dragon");
    mark(place(group, makePerson({ robe: 0x8d6b4a, hair: 0x4a3428, hairStyle: "long" }), 1040, 500), "mira");
    [[480, 700], [470, 620], [520, 780]].forEach(([x, y], index) => {
      const greeter = makeCreature();
      greeter.scale.setScalar(1.25);
      const spark = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }),
      );
      spark.position.y = 0.95;
      greeter.add(spark);
      mark(place(group, greeter, x, y), "greeter", index);
    });
    [[1412, 724], [1386, 789], [1438, 659]].forEach(([x, y], index) => {
      const trickster = makePerson({ robe: 0x9b4dff, hair: 0xfff6c8, hairStyle: "wild", ears: true, wings: true, scale: 2.1 });
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0x5ce1ff, transparent: true, opacity: 0.5 }),
      );
      halo.position.y = 0.9;
      trickster.add(halo);
      mark(place(group, trickster, x, y), "trickster", index);
    });
    [[1680, 820], [1820, 700], [1900, 840], [1720, 660]].forEach(([x, y], index) => {
      const creature = mark(place(group, makeCreature(), x, y), "creature", index);
      creature.visible = false;
    });
    for (let i = 0; i < 18; i += 1) {
      const bit = makeCrystal(0.28, i % 2 ? 0xe7d4ff : 0xf7fbff);
      bit.visible = false;
      group.add(bit);
      extras.dust.push(bit);
    }
  }

  if (mapId === "glitterforest") {
    scatter(map, 12, 40, 6).forEach((patch) => {
      addDisc(group, patch.x, patch.y, 1.3 * patch.s, 0.75 * patch.s, 0x245c38, 0.03);
    });
    scatter(map, 32, 60, 13).forEach((tree) => {
      place(group, makeTree(tree.s, true), tree.x, tree.y);
    });
    scatter(map, 14, 50, 21).forEach((bush) => {
      place(group, makeBush(bush.s, 0x3d9a55), bush.x, bush.y);
    });
    scatter(map, 28, 30, 33).forEach((flower, index) => {
      place(group, makeFlower(index % 2 ? 0xffe08a : 0xf4b6dc), flower.x, flower.y);
    });
    const count = 180;
    const positions = new Float32Array(count * 3);
    const rand = mulberry32(44);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = rand() * width;
      positions[i * 3 + 1] = 0.3 + rand() * 1.6;
      positions[i * 3 + 2] = rand() * depth;
    }
    const glitterGeo = new THREE.BufferGeometry();
    glitterGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    group.add(new THREE.Points(glitterGeo, new THREE.PointsMaterial({ color: 0xffd0ea, size: 0.1 })));
    [[160, 620], [240, 760], [120, 800]].forEach(([x, y]) => {
      const pond = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), lambert(0x1a3328));
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.04;
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.85, 16), lambert(0x2a6a5c));
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.07;
      pond.add(rim, water);
      place(group, pond, x, y);
      place(group, makeReeds(), x + 40, y + 20);
    });
    place(group, makeFox(), 1080, 580);
    place(group, makePerson({ robe: 0x8d6b4a, hair: 0x4a3428, hairStyle: "long" }), 900, 660);
    [[860, 540], [1120, 520], [1000, 480], [1160, 620]].forEach(([x, y], index) => {
      mark(place(group, makePerson({ robe: 0xffe08a, hair: 0xffffff, hairStyle: "point", ears: true, wings: true, scale: 0.72 }), x, y), "pixie", index);
    });
  }

  if (mapId === "ocean") {
    const shore = shoreLine * SCALE;
    const waterDepth = depth - shore;
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(width, waterDepth),
      new THREE.MeshLambertMaterial({ color: 0x12749a, transparent: true, opacity: 0.9 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(width / 2, 0.05, shore + waterDepth / 2);
    group.add(water);
    const foam = new THREE.Mesh(
      new THREE.PlaneGeometry(width, 1.6),
      new THREE.MeshBasicMaterial({ color: 0xf7f4ee, transparent: true, opacity: 0.55 }),
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(width / 2, 0.07, shore);
    group.add(foam);
    const rand = mulberry32(71);
    for (let i = 0; i < 70; i += 1) {
      const star = makeCrystal(0.55 + rand() * 0.7, i % 4 === 0 ? 0xfff4c4 : 0xf7fbff);
      star.material = new THREE.MeshBasicMaterial({ color: i % 4 === 0 ? 0xfff6c8 : 0xe7f6ff });
      star.position.set(rand() * width, 0.28 + rand() * 0.35, shore + 1.4 + rand() * (waterDepth - 3));
      group.add(star);
      extras.stars.push(star);
    }
    scatter(map, 16, 40, 15).forEach((rock) => {
      const kept = { ...rock, y: 180 + (rock.y % 640) };
      if (onRoad(map.id, kept.x * SCALE, kept.y * SCALE)) return;
      place(group, makeRock(kept.s * 0.7), kept.x, kept.y);
    });
    [[150, 470], [220, 610], [110, 560], [260, 700]].forEach(([x, y]) => {
      place(group, makeReeds(), x, y);
    });
    addDisc(group, 190, 540, 2.2, 1.3, 0x3d5a32, 0.02);
    const shoreMermaid = makeMermaid();
    place(group, shoreMermaid, 520, 380);
    shoreMermaid.userData.home = shoreMermaid.position.clone();
    extras.shoreMermaid = shoreMermaid;
    mark(place(group, makeFrog(), 820, 280), "beachFrog");
  }

  if (mapId === "sun") {
    const walls = [0xf6e2b8, 0xf3d7a2, 0xfff1d0, 0xe8c48a];
    const roofs = [0xa24a16, 0xc45a1a, 0x8a3410];
    const clearOfStory = (x, y) => [[420, 700], [1180, 640], [1560, 920], [1960, 760]]
      .every(([nx, ny]) => Math.hypot(nx - x, ny - y) > 150);
    const makeBuilding = (h, wallColor, roofColor, wide) => {
      const building = new THREE.Group();
      const wall = new THREE.Mesh(new THREE.BoxGeometry(wide ? 2.5 : 1.7, h, wide ? 2.1 : 1.5), lambert(wallColor));
      wall.position.y = h / 2;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(wide ? 1.7 : 1.25, 0.8, 4), lambert(roofColor));
      roof.position.y = h + 0.28;
      roof.rotation.y = Math.PI / 4;
      const mark = makeSunMark(wide ? 1.35 : 1.05);
      mark.position.set(0, h * 0.62, (wide ? 1.08 : 0.78) + 0.04);
      const roofSun = makeSunMark(0.34);
      roofSun.position.set(0, h + 0.2, wide ? 0.85 : 0.55);
      roofSun.rotation.x = -1.05;
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.6, 0.08), lambert(0x8a3d10));
      door.position.set(0, 0.32, wide ? 1.08 : 0.78);
      building.add(wall, roof, mark, roofSun, door);
      return building;
    };
    for (let x = 200; x <= 2160; x += 125) {
      [600, 840].forEach((y, row) => {
        if (!clearOfStory(x, y)) return;
        const h = 2.2 + ((x / 125 + row) % 3) * 0.6;
        const building = makeBuilding(h, walls[(x + row) % walls.length], roofs[(x + row) % roofs.length], x % 250 < 130);
        if (y > 720) building.rotation.y = Math.PI;
        place(group, building, x, y);
      });
    }
    for (let x = 300; x <= 2050; x += 210) {
      [250, 1180].forEach((y, row) => {
        if (!clearOfStory(x, y)) return;
        place(group, makeBuilding(1.7 + row * 0.35, walls[(x + row) % walls.length], roofs[row % roofs.length], false), x, y);
      });
    }
    place(group, makeBuilding(3.3, 0xf6e2b8, 0xa24a16, true), 150, 500);
    place(group, makeBuilding(3.3, 0xf6e2b8, 0xa24a16, true), 150, 940);
    [240, 520, 860, 1180, 1560, 1900].forEach((x, index) => {
      const post = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 5), lambert(0x6b4423));
      pole.position.y = 0.65;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
      lamp.position.y = 1.35;
      post.add(pole, lamp);
      place(group, post, x, index % 2 ? 620 : 820);
    });
    place(group, makePerson({ robe: 0xf6d98a, hair: 0xfff3c4, sun: true, scale: 1.7 }), 560, 540);
    place(group, makePerson({ robe: 0xe7b84a, hair: 0xffe08a, hairStyle: "wild", sun: true, scale: 1.55 }), 860, 900);
    [[1500, 580], [1760, 820]].forEach(([x, y]) => {
      place(group, makePerson({ robe: 0xffe9a8, hair: 0xffffff, hairStyle: "point", ears: true, wings: true, sun: true, scale: 0.7 }), x, y);
    });
    const guidePost = new THREE.Group();
    const guidePole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 6), lambert(0x6b4423));
    guidePole.position.y = 1.3;
    const guideLamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1a8 }));
    guideLamp.position.y = 2.65;
    const guidePixie = makePerson({
      robe: 0xffe9a8,
      hair: 0xffffff,
      hairStyle: "point",
      ears: true,
      wings: true,
      sun: true,
      scale: 0.85,
    });
    guidePost.add(guidePole, guideLamp);
    place(group, guidePost, 546, 663);
    const land = guidePost.position.clone();
    land.y += 2.55;
    const start = land.clone();
    start.y += 2.6;
    start.x -= 2.4;
    start.z -= 1.4;
    guidePixie.position.copy(start);
    guidePixie.userData.start = start;
    guidePixie.userData.land = land;
    guidePixie.userData.fly = 0;
    group.add(guidePixie);
    extras.guidePixie = guidePixie;
    extras.guidePost = guidePost;
    const sunTrickster = makePerson({ robe: 0xffd56a, hair: 0xfff3c4, hairStyle: "wild", sun: true, ears: true, scale: 1.2 });
    const trickGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.38 }),
    );
    trickGlow.position.y = 0.85;
    sunTrickster.add(trickGlow);
    mark(place(group, sunTrickster, 1480, 500), "sunTrickster");
    const fountain = new THREE.Group();
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 0.5, 14), lambert(0xe7d7b0));
    basin.position.y = 0.28;
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.7, 0.22, 14), lambert(0xf3e2c0));
    bowl.position.y = 0.55;
    const fountainWater = new THREE.Mesh(
      new THREE.CircleGeometry(0.72, 18),
      new THREE.MeshBasicMaterial({ color: 0x3aa0c8, transparent: true, opacity: 0.15, side: THREE.DoubleSide }),
    );
    fountainWater.rotation.x = -Math.PI / 2;
    fountainWater.position.y = 0.67;
    const fountainIce = new THREE.Mesh(
      new THREE.CircleGeometry(0.74, 18),
      new THREE.MeshBasicMaterial({ color: 0xe7f7ff, transparent: true, opacity: 0.92, side: THREE.DoubleSide }),
    );
    fountainIce.rotation.x = -Math.PI / 2;
    fountainIce.position.y = 0.69;
    const frostShards = [];
    for (let i = 0; i < 6; i += 1) {
      const shard = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), new THREE.MeshBasicMaterial({ color: 0xf4fbff }));
      const angle = (i / 6) * Math.PI * 2;
      shard.position.set(Math.cos(angle) * 0.45, 0.78, Math.sin(angle) * 0.45);
      shard.rotation.z = Math.cos(angle) * 0.4;
      fountain.add(shard);
      frostShards.push(shard);
    }
    fountain.add(basin, bowl, fountainWater, fountainIce);
    fountain.userData.ice = fountainIce;
    fountain.userData.water = fountainWater;
    fountain.userData.shards = frostShards;
    fountain.userData.melt = 0;
    place(group, fountain, 1290, 640);
    extras.fountain = fountain;
    const frost = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 20),
      new THREE.MeshBasicMaterial({ color: 0xe7f4ff, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }),
    );
    frost.rotation.x = -Math.PI / 2;
    group.add(frost);
    extras.frost = frost;
    const wet = new THREE.Mesh(
      new THREE.CircleGeometry(1.25, 20),
      new THREE.MeshBasicMaterial({ color: 0x1a5a78, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
    );
    wet.rotation.x = -Math.PI / 2;
    group.add(wet);
    extras.wet = wet;
    const iceSprite = mark(place(group, makePerson({
      robe: 0xe8f6ff,
      hair: 0xf7fbff,
      hairStyle: "point",
      elf: true,
      staff: "ice",
      skin: 0xe7f4fb,
      scale: 1.35,
    }), 1290, 640), "sprite", 0);
    iceSprite.position.y += 0.62;
    iceSprite.userData.home = iceSprite.position.clone();
    mark(place(group, makePerson({
      robe: 0x2f7ea8,
      hair: 0x7ec8ea,
      hairStyle: "long",
      elf: true,
      staff: "water",
      skin: 0xd7eef4,
      scale: 1.35,
    }), 1348, 690), "sprite", 1);
    addCityWalls(group, map);
  }

  if (mapId === "kingdom") {
    [[400, 380, true], [400, 900, true], [720, 370, true], [720, 910, true], [1020, 380, false], [1160, 900, false], [1280, 390, false], [280, 890, false]].forEach(([x, y, wide], index) => {
      const house = new THREE.Group();
      const h = wide ? 2.5 : 3.5;
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(wide ? 1.2 : 0.58, wide ? 1.4 : 0.75, h, 8),
        lambert(index % 2 ? 0xf7ead0 : 0xf3e2c0),
      );
      shaft.position.y = h / 2;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(wide ? 1.25 : 0.74, 10, 8),
        lambert(index % 3 ? 0xf7c6d8 : 0xf7ead0),
      );
      dome.position.y = h;
      dome.scale.y = 0.62;
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 5), lambert(0xf2d48a));
      fin.position.y = h + (wide ? 0.72 : 0.48);
      house.add(shaft, dome, fin);
      place(group, house, x, y);
    });
    const besideStreet = (y) => Math.abs(y - 640) > 240;
    scatter(map, 36, 50, 12).forEach((coral, index) => {
      if (!besideStreet(coral.y)) return;
      const clump = new THREE.Group();
      const material = lambert(index % 3 === 0 ? 0xff8fbf : index % 3 === 1 ? 0xf2d48a : 0xffb070);
      for (let i = 0; i < 5; i += 1) {
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.85 + (i % 2) * 0.35, 5), material);
        branch.position.set((i - 2) * 0.16, 0.45, (i % 2) * 0.08);
        branch.rotation.z = (i - 2) * 0.28;
        clump.add(branch);
      }
      place(group, clump, coral.x, coral.y);
    });
    scatter(map, 32, 45, 19).forEach((frond) => {
      if (!besideStreet(frond.y)) return;
      place(group, makeKelp(1.1 + frond.s * 0.7), frond.x, frond.y);
    });
    for (let x = 480; x <= 1240; x += 150) {
      [340, 940].forEach((y, row) => {
        place(group, makeKelp(1.4 + (row % 2) * 0.5), x, y);
        if ((x + y) % 140 === 0) {
          const clump = new THREE.Group();
          const material = lambert(row % 2 ? 0xff8fbf : 0xf2d48a);
          for (let i = 0; i < 4; i += 1) {
            const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.05, 5), material);
            branch.position.set((i - 1.5) * 0.18, 0.5, 0);
            branch.rotation.z = (i - 1.5) * 0.3;
            clump.add(branch);
          }
          place(group, clump, x + 30, y + 20);
        }
      });
    }
    const hairColors = [0xc4477a, 0x7ec8ea, 0xf2d48a, 0x6a8f45, 0xe7a0c4, 0xfff6c8];
    [[900, 390, 2], [900, 890, 2], [1100, 380, 1.6], [1100, 900, 1.6], [700, 890, 1.5]].forEach(([x, y, size], index) => {
      const mermaid = makeMermaid();
      mermaid.scale.setScalar(size);
      const hair = hairColors[index % hairColors.length];
      mermaid.traverse((child) => {
        if (child.material && child.material.color && child.material.color.getHex() === 0xc4477a) {
          child.material = lambert(hair);
        }
      });
      place(group, mermaid, x, y);
      mermaid.rotation.y = -Math.PI / 2;
    });
    const closePrincess = makeMermaid();
    closePrincess.scale.setScalar(2.2);
    place(group, closePrincess, 1040, 390);
    closePrincess.rotation.y = -Math.PI / 2;
  }

  addHorizon(group, mapId);
  return { group, crowns, groundMaterial, extras };
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 280);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3a5a40, 1.15));
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.35);
  sun.position.set(20, 40, 10);
  scene.add(sun);

  const looks = {
    zoey: makePrincess(),
    dave: makeWarrior(),
    lyis: makeWizard(),
    morgan: makeFlowerHero(),
  };
  const hero = new THREE.Group();
  let heroLook = "zoey";
  Object.entries(looks).forEach(([id, look]) => {
    look.visible = id === heroLook;
    hero.add(look);
  });
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.14 }),
  );
  glow.position.y = 0.7;
  glow.name = "glow";
  const carried = makeMermaid();
  carried.name = "carried";
  carried.position.set(0.05, 0.95, 0.42);
  carried.rotation.set(0.35, 0.4, 1.15);
  carried.scale.setScalar(0.62);
  carried.visible = false;
  hero.add(glow, carried);
  scene.add(hero);

  const cameraPos = new THREE.Vector3(30, 12, 48);
  let placeRoot = null;
  let placeState = null;
  let mapId = "forest";

  function resize(width, height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  }

  function load(nextMap) {
    if (placeRoot) scene.remove(placeRoot);
    mapId = nextMap;
    placeState = buildPlace(nextMap);
    placeRoot = placeState.group;
    scene.add(placeRoot);
    scene.background = new THREE.Color(maps[nextMap].sky);
    scene.fog = new THREE.Fog(maps[nextMap].sky, 22, 96);
  }

  function update(state) {
    const flags = state.flags || {};
    hero.visible = state.showHero;
    const groundY = terrainHeight(maps[mapId], state.hero.x, state.hero.z);
    hero.position.set(
      state.hero.x,
      groundY + (state.moving ? Math.sin(state.time * 8) * 0.06 : 0),
      state.hero.z,
    );
    hero.rotation.y = state.hero.yaw;
    const nextLook = looks[state.character] ? state.character : "zoey";
    if (nextLook !== heroLook) {
      looks[heroLook].visible = false;
      looks[nextLook].visible = true;
      heroLook = nextLook;
    }
    const costume = looks[heroLook];
    if (costume.userData.accent) costume.userData.accent.color.setHex(state.robe || 0xe2b83a);
    const arms = costume.getObjectByName("arms");
    if (arms) arms.rotation.x = state.carrying ? 1.05 : 0;
    glow.material.color.setHex(state.robe || 0xe2b83a);
    glow.material.opacity = state.seashell ? 0.34 : 0.12;
    carried.visible = !!state.carrying;

    if (placeState && mapId === "forest") {
      const thawing = typeof flags.thaw === "number";
      const frozenLook = !!flags.frozen || thawing;
      const radius = frozenLook ? 4 + (thawing ? flags.thaw * flags.thaw * 90 : 0) : 999;
      const uniforms = placeState.groundMaterial.uniforms;
      if (uniforms) {
        uniforms.uFrozen.value = frozenLook ? 1 : 0;
        uniforms.uRadius.value = radius;
        uniforms.uCenter.value.set(state.hero.x, state.hero.z);
      }
      placeState.crowns.forEach((crown) => {
        const dist = Math.hypot(crown.parent.position.x - state.hero.x, crown.parent.position.z - state.hero.z);
        const iced = frozenLook && dist > radius;
        crown.material.color.setHex(iced ? 0xf4fbff : 0x1f6a3c);
      });
      if (placeState.extras.door) {
        const door = placeState.extras.door;
        const grow = flags.doorGrow || 0;
        door.visible = grow > 0.02;
        const size = 0.08 + grow * 1.35;
        door.scale.setScalar(size);
        door.rotation.y = Math.atan2(state.hero.x - door.position.x, state.hero.z - door.position.z);
        if (door.userData.portal) door.userData.portal.material.opacity = 0.2 + grow * 0.75;
        if (door.userData.beam) door.userData.beam.material.opacity = 0.05 + grow * 0.34;
        if (door.userData.motes) {
          door.userData.motes.forEach((mote, index) => {
            const angle = state.time * 1.5 + index * 0.8;
            mote.position.set(Math.cos(angle) * 0.72, 1.15 + Math.sin(angle * 2) * 0.35, Math.sin(angle) * 0.22);
          });
        }
        door.userData.companions.forEach((companion) => {
          companion.visible = grow > 0.82;
        });
      }
    }

    if (placeState && placeState.extras.guidePost && state.scene === "sun-city" && !placeState.extras.guidePost.userData.locked) {
      const post = placeState.extras.guidePost;
      const yaw = state.hero.yaw;
      const x = state.hero.x + Math.sin(yaw) * 6.2 + Math.cos(yaw) * 0.2;
      const z = state.hero.z + Math.cos(yaw) * 6.2 - Math.sin(yaw) * 0.2;
      post.position.set(x, terrainHeight(maps.sun, x, z), z);
      post.userData.locked = true;
      const pixie = placeState.extras.guidePixie;
      const land = post.position.clone();
      land.y += 2.55;
      const start = land.clone();
      start.y += 2.8;
      start.x -= Math.sin(yaw) * 2.6;
      start.z -= Math.cos(yaw) * 2.6;
      pixie.userData.start = start;
      pixie.userData.land = land;
      pixie.userData.fly = 0;
      pixie.position.copy(start);
    }
    if (placeState && placeState.extras.guidePixie) {
      const pixie = placeState.extras.guidePixie;
      if (state.scene === "sun-city" && placeState.extras.guidePost && placeState.extras.guidePost.userData.locked) {
        pixie.userData.fly = Math.min(1, (pixie.userData.fly || 0) + state.dt * 0.32);
      }
      const ease = pixie.userData.fly * pixie.userData.fly * (3 - 2 * pixie.userData.fly);
      pixie.position.lerpVectors(pixie.userData.start, pixie.userData.land, ease);
      if (pixie.userData.fly < 1) {
        pixie.position.y += Math.sin(state.time * 11) * 0.1 * (1 - ease);
        pixie.rotation.y = Math.atan2(
          pixie.userData.land.x - pixie.userData.start.x,
          pixie.userData.land.z - pixie.userData.start.z,
        );
        pixie.rotation.x = 0.15 + ease * 0.4;
      } else {
        pixie.position.y = pixie.userData.land.y + Math.sin(state.time * 2.2) * 0.035;
        pixie.rotation.x = 0.55;
        pixie.rotation.y = state.hero.yaw + Math.PI;
      }
    }

    if (placeState && placeState.extras.fountain) {
      const fountain = placeState.extras.fountain;
      const leaving = state.scene === "sun-clear" || state.pending === "sun-clear" || state.scene === "sun-tricked" || state.pending === "sun-tricked";
      if (leaving) fountain.userData.melt = Math.min(1, fountain.userData.melt + state.dt * 0.45);
      const melt = fountain.userData.melt;
      fountain.userData.ice.material.opacity = 0.92 * (1 - melt);
      fountain.userData.water.material.opacity = 0.12 + melt * 0.62;
      fountain.userData.shards.forEach((shard) => {
        shard.visible = melt < 0.85;
        shard.scale.y = 1 - melt;
      });
      if (state.scene === "sun-alley" && !fountain.userData.locked) {
        const yaw = state.hero.yaw;
        const x = state.hero.x + Math.sin(yaw) * 5.5;
        const z = state.hero.z + Math.cos(yaw) * 5.5;
        fountain.position.set(x, terrainHeight(maps.sun, x, z), z);
        fountain.userData.locked = true;
      }
    }

    if (placeState && placeState.extras.glitter) {
      placeState.extras.glitter.forEach((glitter, layer) => {
        const positions = glitter.geometry.attributes.position;
        const base = glitter.userData.base;
        for (let i = 0; i < positions.count; i += 1) {
          positions.setY(i, base[i] + Math.sin(state.time * (1.6 + layer * 0.4) + i * 0.35) * 0.16);
        }
        positions.needsUpdate = true;
      });
    }

    if (placeState && placeState.extras.actors) {
      const going = (id) => state.scene === id || state.pending === id;
      const groundAt = (x, z) => terrainHeight(maps[mapId], x, z);
      const stepTo = (actor, x, z, speed) => {
        const dx = x - actor.position.x;
        const dz = z - actor.position.z;
        const dist = Math.hypot(dx, dz) || 0.001;
        const step = Math.min(dist, speed * state.dt);
        actor.position.x += (dx / dist) * step;
        actor.position.z += (dz / dist) * step;
        actor.position.y = groundAt(actor.position.x, actor.position.z);
        if (step > 0.001) actor.rotation.y = Math.atan2(dx, dz);
      };
      const flee = (actor, speed) => {
        const dx = actor.position.x - state.hero.x;
        const dz = actor.position.z - state.hero.z;
        const dist = Math.hypot(dx, dz) || 1;
        actor.position.x += (dx / dist) * speed * state.dt;
        actor.position.z += (dz / dist) * speed * state.dt;
        actor.position.y = groundAt(actor.position.x, actor.position.z);
        actor.rotation.y = Math.atan2(dx, dz);
      };
      const fadeOut = (actor) => {
        actor.userData.alpha = Math.max(0, (actor.userData.alpha ?? 1) - state.dt * 0.85);
        actor.traverse((child) => {
          if (!child.isMesh || !child.material) return;
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material) => {
            material.transparent = true;
            material.opacity = actor.userData.alpha;
          });
        });
        if (actor.userData.alpha <= 0.04) actor.visible = false;
      };
      const beside = (back, side) => {
        const yaw = state.hero.yaw;
        return {
          x: state.hero.x - Math.sin(yaw) * back + Math.cos(yaw) * side,
          z: state.hero.z - Math.cos(yaw) * back - Math.sin(yaw) * side,
        };
      };
      placeState.extras.actors.forEach((actor) => {
        const role = actor.userData.actor;
        const home = actor.userData.home;
        const dist = Math.hypot(actor.position.x - state.hero.x, actor.position.z - state.hero.z);
        if (role === "trickster" && going("swamp-cheer")) {
          flee(actor, 4.6);
          actor.rotation.y += state.dt * 7;
          fadeOut(actor);
        } else if (role === "trickster") {
          actor.position.x = home.x;
          actor.position.z = home.z;
          if (state.scene === "swamp-tricksters") {
            const spot = beside(-5.2, (actor.userData.slot - 1) * 1.7);
            stepTo(actor, spot.x, spot.z, 8);
            actor.position.y = groundAt(actor.position.x, actor.position.z) + 1.05 + Math.sin(state.time * 3 + actor.userData.slot) * 0.12;
          } else {
            actor.position.x = home.x;
            actor.position.z = home.z;
            actor.position.y = home.y + 0.8 + Math.sin(state.time * 2.1 + actor.userData.slot) * 0.16;
          }
          actor.rotation.y = state.time * 0.7 + actor.userData.slot;
        } else if (role === "greeter") {
          if (state.pending === "shore") {
            flee(actor, 3.8);
            fadeOut(actor);
          } else if (state.scene === "swamp") {
            const spot = beside(-5.1, (actor.userData.slot - 1) * 1.65);
            stepTo(actor, spot.x, spot.z, 7);
            actor.position.y = groundAt(actor.position.x, actor.position.z) + Math.abs(Math.sin(state.time * 6 + actor.userData.slot)) * 0.28;
            actor.rotation.y = Math.atan2(state.hero.x - actor.position.x, state.hero.z - actor.position.z);
          } else if (state.pending === "swamp") {
            actor.position.y = home.y + Math.abs(Math.sin(state.time * 5 + actor.userData.slot)) * 0.35;
          }
        } else if (role === "creature") {
          const cheering = going("swamp-cheer");
          actor.visible = cheering;
          if (cheering) {
            actor.position.x = home.x;
            actor.position.z = home.z;
            actor.position.y = home.y + Math.abs(Math.sin(state.time * 7 + actor.userData.slot)) * 0.45;
          }
        } else if (role === "sprite" && (going("sun-clear") || going("sun-tricked"))) {
          const spot = beside(0.45, actor.userData.slot === 0 ? -1.7 : 1.7);
          stepTo(actor, spot.x, spot.z, 12);
          if (Math.hypot(actor.position.x - spot.x, actor.position.z - spot.z) < 0.45) {
            actor.rotation.y = state.hero.yaw;
          }
        } else if (role === "sprite" && state.scene === "sun-alley" && placeState.extras.fountain && placeState.extras.fountain.userData.locked) {
          const fountain = placeState.extras.fountain;
          const yaw = state.hero.yaw;
          const side = actor.userData.slot === 0 ? 0 : 1.75;
          actor.position.x = fountain.position.x + Math.cos(yaw) * side;
          actor.position.z = fountain.position.z - Math.sin(yaw) * side;
          actor.position.y = fountain.position.y + (actor.userData.slot === 0 ? 0.62 : 0);
          actor.rotation.y = Math.atan2(state.hero.x - actor.position.x, state.hero.z - actor.position.z);
        } else if (role === "sunTrickster") {
          if (going("sun-clear") || state.scene === "sun-tricked") {
            flee(actor, 5.2);
            fadeOut(actor);
          } else if (state.scene === "sun-alley") {
            const spot = beside(-5.2, 1.6);
            stepTo(actor, spot.x, spot.z, 6);
            actor.position.y = groundAt(actor.position.x, actor.position.z) + 0.9 + Math.sin(state.time * 3) * 0.12;
          } else {
            actor.position.y = home.y + 1.15 + Math.sin(state.time * 2) * 0.15;
          }
        } else if (role === "elf" && going("home-saved")) {
          flee(actor, 3.6);
        } else if (role === "pixie" && going("glitter-forest") && dist < 11) {
          flee(actor, 5.6);
          fadeOut(actor);
        } else if (role === "dragon" && going("false-foxy") && dist < 14) {
          actor.userData.lift = (actor.userData.lift || 0) + state.dt * 2.5;
          const dx = actor.position.x - state.hero.x;
          const dz = actor.position.z - state.hero.z;
          const mag = Math.hypot(dx, dz) || 1;
          actor.position.x += (dx / mag) * 3.4 * state.dt;
          actor.position.z += (dz / mag) * 3.4 * state.dt;
          actor.position.y = groundAt(actor.position.x, actor.position.z) + actor.userData.lift;
          actor.rotation.y = Math.atan2(dx, dz);
        } else if (role === "mira" && going("false-foxy")) {
          const spot = beside(-2.5, 0.35);
          stepTo(actor, spot.x, spot.z, 6.4);
        } else if (role === "forestMira" && state.pending === "false-foxy") {
          flee(actor, 4.2);
        } else if (role === "beachFrog" && (state.scene === "frog" || state.pending === "frog-swamp")) {
          const spot = beside(1.15, 0.5);
          stepTo(actor, spot.x, spot.z, 4.2);
          actor.position.y += Math.abs(Math.sin(state.time * 12)) * 0.22;
        } else if (role === "kissFrog") {
          const follow = state.pending === "frog-swamp" && state.scene !== "frog-swamp";
          actor.visible = follow;
          if (follow) {
            const spot = beside(1.25, -0.45);
            stepTo(actor, spot.x, spot.z, 5);
            actor.position.y += Math.abs(Math.sin(state.time * 12)) * 0.2;
          }
        } else if (role === "prince") {
          actor.visible = state.scene === "frog-swamp";
        }
        if (role === "sprite" && placeState.extras.frost && placeState.extras.wet) {
          const patch = actor.userData.slot === 0 ? placeState.extras.frost : placeState.extras.wet;
          patch.position.set(actor.position.x, groundAt(actor.position.x, actor.position.z) + 0.08, actor.position.z);
        }
      });
      if (going("swamp-cheer")) {
        placeState.extras.dust.forEach((bit, index) => {
          if (!bit.userData.burst) {
            bit.userData.burst = true;
            bit.visible = true;
            const ang = (index / placeState.extras.dust.length) * Math.PI * 2;
            bit.position.set(state.hero.x, 1.25, state.hero.z);
            bit.userData.vx = Math.cos(ang) * (2.6 + (index % 3) * 0.55);
            bit.userData.vz = Math.sin(ang) * (2.6 + (index % 4) * 0.4);
            bit.userData.vy = 2.1 + (index % 5) * 0.3;
          }
          bit.userData.vy -= state.dt * 4.2;
          bit.position.x += bit.userData.vx * state.dt;
          bit.position.z += bit.userData.vz * state.dt;
          bit.position.y += bit.userData.vy * state.dt;
          if (bit.position.y < 0.2) bit.visible = false;
        });
      }
    }

    if (placeState && placeState.extras.shoreMermaid) {
      const mermaid = placeState.extras.shoreMermaid;
      if (state.scene === "shore" && !mermaid.userData.shown) {
        const yaw = state.hero.yaw;
        mermaid.visible = true;
        mermaid.position.set(
          state.hero.x + Math.sin(yaw) * 4.6,
          terrainHeight(maps.ocean, state.hero.x, state.hero.z) + 0.05,
          state.hero.z + Math.cos(yaw) * 4.6,
        );
        mermaid.rotation.y = yaw + Math.PI;
        mermaid.scale.setScalar(1.45);
        mermaid.userData.home = mermaid.position.clone();
        mermaid.userData.shown = true;
      } else if (state.scene === "directions") {
        mermaid.visible = true;
        if (!mermaid.userData.settled) {
          const yaw = state.hero.yaw;
          mermaid.position.set(
            state.hero.x + Math.sin(yaw) * 3.4,
            0.42,
            state.hero.z + Math.cos(yaw) * 3.4,
          );
          mermaid.rotation.y = yaw + Math.PI / 2;
          mermaid.scale.setScalar(1.45);
          mermaid.userData.settled = true;
        }
      } else {
        mermaid.visible = !state.carrying;
        if (mermaid.userData.home) mermaid.position.copy(mermaid.userData.home);
      }
    }

    if (placeState) {
      placeState.extras.stars.forEach((star, index) => {
        const pulse = 0.75 + Math.abs(Math.sin(state.time * 2.2 + index)) * 0.55;
        star.scale.setScalar(pulse);
      });
    }

    const look = new THREE.Vector3(state.hero.x, groundY + 1.2, state.hero.z);
    let desired;
    if (!state.showHero) {
      const spin = state.time * 0.12;
      desired = new THREE.Vector3(48 + Math.sin(spin) * 16, 16, 36 + Math.cos(spin) * 12);
      look.set(42, 0, 34);
    } else {
      desired = new THREE.Vector3(
        state.hero.x - Math.sin(state.hero.yaw) * 8,
        groundY + 6.2,
        state.hero.z - Math.cos(state.hero.yaw) * 8,
      );
    }
    const blend = state.snap ? 1 : 1 - Math.exp(-4 * state.dt);
    cameraPos.lerp(desired, blend);
    camera.position.copy(cameraPos);
    camera.lookAt(look);
    renderer.render(scene, camera);
  }

  return { resize, load, update };
}
