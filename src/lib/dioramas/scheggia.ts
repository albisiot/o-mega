import { BoxGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, Group, OctahedronGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, aim, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, rubble } from "@/lib/diorama-props";

/**
 * Scheggia (P366): over the rubble of the collapse where it all began, the youngest of the
 * Ruoccos, curly hair, thin moustache and red crew jacket, hangs in mid-air with his arms flung
 * wide. A ring of stone and glass shards spins round him, and he fires it like shrapnel at two
 * drones of the Compagnia: shards streak out on magenta trails and burst on them. The price: a
 * hothead who reads nobody's mind, he never notices the third drone creeping up behind him over
 * the broken wall, its red eye blinking.
 */
export function scheggia(kit: Kit): Framing {
  const { add, box, ball, decorate, tick } = kit;
  const GLASS = 0xbfefff;
  const STONE = 0x8a8f9e;
  const DRONE = 0x2e3240;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x2e2c38, 0x201e28, 0.5);

  // What is left of the house: a wall with an empty window, a heap of rubble, a slab, rebar.
  const wall = box(1.5, 1.9, 0.25, 0x4a4256, -0.75, G, -1.5, { delay: 0.1, ink: 1.02 });
  decorate(wall, new BoxGeometry(0.5, 0.6, 0.01), 0x141420, [[0.1, 1.15, 0.13]]);
  decorate(wall, new ConeGeometry(0.08, 0.22, 3), GLASS, [
    [-0.08, 0.95, 0.135, 0.3],
    [0.28, 1.35, 0.135, 2.6],
  ]);
  [
    [-1.2, 0.3, 0.5],
    [-0.5, 0.25, 0.35],
  ].forEach(([x, h, w], i) => box(w, h, 0.25, 0x4a4256, x, G + 1.9, -1.5, { delay: 0.14 + i * 0.03, rotation: [0, 0, i ? -0.2 : 0.15] }));
  rubble(kit, 0.6, -1.15, G, 0.2, 9, 0.6);
  rubble(kit, -1.45, -0.6, G, 0.25, 6, 0.45);
  box(1.1, 0.12, 0.7, 0x5d6680, 0.9, G + 0.15, -1.0, { delay: 0.3, rotation: [0.1, 0.4, 0.3] });
  [0.2, 0.5].forEach((dx, i) => box(0.025, 0.7, 0.025, 0x8a4a3a, 0.6 + dx, G + 0.2, -0.95, { delay: 0.35, noInk: true, rotation: [0.3, 0, -0.4 + i * 0.7] }));
  add(new CylinderGeometry(0.55, 0.55, 0.01, 20).scale(1, 1, 0.7), 0x14121c, 0.1, G + 0.005, 0.35, { delay: 0.4, flat: true, noInk: true });

  // Scheggia in the air, arms flung out at the drones.
  const H = 2.35;
  const u = H / 2.4;
  const Y = G + 0.7;
  const boy = figure(kit, {
    x: 0.1,
    z: 0.35,
    y: Y,
    facing: 0.3,
    height: H,
    build: "slim",
    skin: 0xc08a5a,
    hair: { style: "curly", color: 0x141016 },
    face: { mouth: "open", brows: "angry" },
    top: { kind: "jacket", color: 0xc0283a, accent: 0x8a1a2a },
    bottom: { kind: "trousers", color: 0x3e342c },
    shoes: 0x2a2018,
    arms: [
      [-0.95, 1.95, 0.25],
      [0.95, 1.85, 0.1],
    ],
    legs: "stride",
    delay: 0.8,
  });
  const RH = boy.headRadius;
  decorate(boy.headPart, new BoxGeometry(0.11 * u, 0.016 * u, 0.03), 0x141016, [[0, RH * 1.06 - 0.064 * u, RH * 0.9 + 0.005]]);

  // The drones: two in front taking hits, one creeping up behind him.
  const drone = (at: Point, size: number, delay: number) => {
    const parts: Group[] = [box(0.36 * size, 0.12 * size, 0.36 * size, DRONE, ...at, { delay })];
    const blades: Group[] = [];
    [0.8, 2.4, 3.9, 5.5].forEach((a, k) => {
      const [dx, dz] = [Math.sin(a) * 0.3 * size, Math.cos(a) * 0.3 * size];
      parts.push(box(0.04 * size, 0.04 * size, 0.42 * size, DRONE, at[0] + dx / 2, at[1] + 0.06 * size, at[2] + dz / 2, { delay: delay + 0.03, rotation: [0, a, 0] }));
      parts.push(add(new CylinderGeometry(0.03, 0.03, 0.06, 8), DRONE, at[0] + dx, at[1] + 0.08 * size, at[2] + dz, { delay: delay + 0.05 }));
      blades.push(box(0.3 * size, 0.012, 0.04, 0x8a93a3, at[0] + dx, at[1] + 0.14 * size, at[2] + dz, { delay: delay + 0.08 + k * 0.01, noInk: true, rotation: [0, k, 0] }));
    });
    const eye = ball(0.06 * size, MAGENTA, at[0], at[1] - 0.04 * size, at[2] + 0.15 * size, { delay: delay + 0.1, flat: true });
    return { parts: [...parts, ...blades, eye], blades, eye };
  };
  const targets: Point[] = [
    [-1.5, G + 2.75, -0.55],
    [1.65, G + 2.35, -0.25],
  ];
  const drones = [drone(targets[0], 1, 0.5), drone(targets[1], 1, 0.6), drone([-0.7, G + 1.3, -0.95], 0.7, 0.7)];
  const sneak = drones[2];
  // Bursts where the shards hit: white and magenta stars.
  const bursts = targets.map((p, i) =>
    [0, 1, 2, 3, 4, 5].map((k) =>
      box(0.035, k % 2 ? 0.2 : 0.3, 0.035, k % 2 ? MAGENTA : 0xffffff, p[0] + (i ? -0.15 : 0.15), p[1] + 0.02, p[2] + 0.22, { delay: 1.8, flat: true, noInk: true, rotation: [0.3, 0, k * 1.05] }),
    ),
  );

  // The ring of shards round his chest, tilted, and the ones already flying.
  const centre: Point = [0.1, Y + 1.35 * u, 0.35];
  const ring = new Group();
  wall.parent?.add(ring);
  ring.position.set(...centre);
  ring.rotation.set(0.35, 0, 0.15);
  const shard = (glass: boolean, size: number) => (glass ? new OctahedronGeometry(size).scale(0.45, 1.4, 0.25) : new DodecahedronGeometry(size * 0.7));
  const shards: Group[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const glass = k % 2 === 0;
    const part = add(shard(glass, 0.1 + (k % 3) * 0.02), glass ? GLASS : STONE, Math.cos(a) * 0.95, -0.08, Math.sin(a) * 0.95, { delay: 1.4 + k * 0.02, flat: glass, rotation: [k, k * 2, 0] });
    ring.add(part);
    shards.push(part);
  }
  const flights = targets.flatMap((target, i) =>
    [0, 1, 2].map((k) => {
      const from = new Vector3(centre[0] + (i ? 0.7 : -0.7), centre[1] + 0.1 * k, centre[2] + 0.15);
      const to = new Vector3(...target);
      const { rotation } = aim([to.x, to.y, to.z], [from.x, from.y, from.z]);
      const glass = k !== 1;
      const piece = add(shard(glass, 0.09), glass ? GLASS : STONE, 0, 0, 0, { delay: 1.6, flat: glass });
      const trail = box(0.03, 0.45, 0.03, k === 1 ? CYAN : MAGENTA, 0, 0, 0, { delay: 1.6, flat: true, noInk: true, rotation });
      return { from, to, piece, trail, phase: (k + i * 0.5) / 3 };
    }),
  );

  const rest = drones.map((d) => d.parts.map((part) => part.position.y));
  const p = new Vector3();
  tick((t) => {
    ring.rotation.y = t * 1.4;
    shards.forEach((part, k) => (part.rotation.y = k * 2 + t * 3));
    for (const f of flights) {
      const s = (t * 0.9 + f.phase) % 1;
      p.lerpVectors(f.from, f.to, s);
      f.piece.position.copy(p);
      f.piece.rotation.z = t * 6;
      // The trail runs back from the shard along the way it came.
      f.trail.position.copy(p);
      f.trail.children[0].scale.y = Math.min(1, s * 4);
    }
    drones.forEach((d, i) => {
      d.parts.forEach((part, k) => (part.position.y = rest[i][k] + Math.sin(t * 2.2 + i * 2) * 0.05));
      d.blades.forEach((blade, k) => (blade.rotation.y = k + t * 25));
    });
    bursts.forEach((rays, i) => rays.forEach((ray) => (ray.visible = Math.floor(t * 6 + i * 3) % 4 !== 3)));
    sneak.eye.visible = Math.floor(t * 2) % 3 !== 2;
  });

  return { width: 4.9, height: 4.6, lookY: 1.75 };
}
