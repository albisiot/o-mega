import { BoxGeometry, CylinderGeometry, OctahedronGeometry, SphereGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, jag, limb, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, lamp, puddle, ring } from "@/lib/diorama-props";

/**
 * Isobara (P397): the weatherman of Telemegara on a harbour street at night, grey hair combed
 * back and a big grey moustache, navy blazer and tie, conducts the weather with his map
 * pointer: over a gang of thugs a black cloud hangs on a weather map of glowing isobars drawn
 * on the paving, and hail pours down on them while they cower with their arms over their heads,
 * lightning crackling. The price: no strength and nowhere to hide, a TV camera on its tripod
 * films him the whole time, its red light on.
 */
export function isobara(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const NAVY = 0x1e2a50;
  const CLOUD = 0x3a4058;
  const HAIL = 0xeef4ff;
  const F = octagonBase(kit, 0x1a1a26);
  const G = floor(kit, F, 0.06, 0x2c3242, 0x1e2232, 0.5);

  // The street: a lamp and a puddle; the weather map drawn round the thugs in rings.
  const light = lamp(kit, -0.35, -1.75, G, 0.15, 2.2);
  puddle(kit, -0.2, 1.3, G, 0.3, 0.35, CYAN);
  const CX = 1.0;
  const CZ = -0.25;
  [0.45, 0.75, 1.02].forEach((radius, k) => ring(kit, [CX, G + 0.004, CZ], radius, k % 2 ? CYAN : MAGENTA, 0.3 + k * 0.05));

  // Isobara, the pointer raised like a baton, the other hand in his pocket.
  const facing = 0.5;
  const man = figure(kit, {
    x: -0.75,
    z: -0.05,
    y: G,
    facing,
    height: 2.4,
    skin: 0xe0b098,
    hair: { style: "short", color: 0xc8ccd4 },
    face: { mouth: "smirk", brows: "angry", beard: "moustache", beardColor: 0xc8ccd4 },
    top: { kind: "suit", color: NAVY, accent: 0xe8e6e0, tie: 0x34488a },
    bottom: { kind: "trousers", color: 0x1a2444 },
    shoes: 0x14121c,
    arms: ["hip", [0.55, 2.15, 0.4]],
    legs: "stride",
    delay: 0.8,
  });
  // A bigger moustache, its ends turned down.
  const R = man.headRadius;
  decorate(man.headPart, new BoxGeometry(0.11, 0.05, 0.05), 0xc8ccd4, [
    [-0.06, R * 1.06 - 0.075, R * 0.9, 0.25],
    [0.06, R * 1.06 - 0.075, R * 0.9, -0.25],
  ]);
  // The pointer, its white tip sparkling.
  const hand = man.hands[1];
  const cloudAt = new Vector3(CX, G + 2.75, CZ);
  const reach = cloudAt.clone().sub(new Vector3(...hand)).setLength(0.8);
  const tip: Point = [hand[0] + reach.x, hand[1] + reach.y, hand[2] + reach.z];
  limb(kit, hand, tip, 0.028, 0.018, 0xc8ccd6, { delay: 1.4 });
  const spark = add(new OctahedronGeometry(0.07), HAIL, tip[0], tip[1] - 0.07, tip[2], { delay: 1.5, flat: true, noInk: true });
  const rays = zigzag(kit, [[tip[0] - 0.14, tip[1], tip[2]], [tip[0] + 0.14, tip[1], tip[2]]], 0.015, HAIL, 1.55).concat(
    zigzag(kit, [[tip[0], tip[1] - 0.14, tip[2]], [tip[0], tip[1] + 0.14, tip[2]]], 0.015, HAIL, 1.56),
  );

  // The cloud over the thugs.
  const cloud = [
    [0, 0, 0, 0.42],
    [-0.42, -0.1, 0.05, 0.32],
    [0.42, -0.08, -0.05, 0.34],
    [0.15, 0.22, -0.1, 0.3],
    [-0.2, 0.15, 0.12, 0.28],
  ].map(([dx, dy, dz, r], k) => ball(r, k % 2 ? CLOUD : 0x2c3048, CX + dx, cloudAt.y + dy - r, CZ + dz, { delay: 0.5 + k * 0.04 }));
  const cloudRest = cloud.map((part) => part.position.y);
  const bolt = zigzag(kit, jag([CX + 0.35, cloudAt.y - 0.35, CZ + 0.1], [CX + 0.55, G + 0.05, CZ + 0.55], 5, 0.12, 3), 0.04, YELLOW, 1.7);

  // The thugs, cowering under the hail.
  const thug = (x: number, z: number, turn: number, color: number, kind: "hoodie" | "jacket", kneel: boolean, delay: number) =>
    figure(kit, {
      x,
      z,
      y: G,
      facing: turn,
      height: 2.1,
      build: "broad",
      skin: 0xc89070,
      hair: { style: kneel ? "short" : "spiky", color: 0x1f1b22 },
      face: { mouth: "open", brows: "worried", beard: "stubble", beardColor: 0x2a2020 },
      top: { kind, color, accent: 0x14121c },
      bottom: { kind: "trousers", color: 0x23222b },
      shoes: 0xe0dccf,
      arms: [
        [-0.1, kneel ? 1.78 : 2.18, 0.1],
        [0.12, kneel ? 1.8 : 2.2, 0.04],
      ],
      legs: kneel ? "kneel" : "wide",
      delay,
    });
  const thugs = [thug(0.55, -0.7, -0.1, 0x5a2040, "hoodie", false, 1.0), thug(1.5, 0.15, -0.5, 0x2c3440, "jacket", true, 1.1)];
  const shake = thugs.map((one) => one.parts.map((part) => part.position.x));

  // Hail: stones falling from the cloud, more lying on the ground.
  const pick = (k: number, n: number) => {
    const v = Math.sin(k * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const stones = Array.from({ length: 22 }, (_, k) => {
    const a = pick(k, 1) * Math.PI * 2;
    const r = Math.sqrt(pick(k, 2)) * 0.75;
    const at: Point = [CX + Math.cos(a) * r, 0, CZ + Math.sin(a) * r * 0.8];
    return { stone: ball(0.06 + pick(k, 3) * 0.035, HAIL, at[0], G, at[2], { delay: 1.6 + k * 0.02 }), at, phase: pick(k, 4) };
  });
  for (let k = 0; k < 12; k++) {
    const a = pick(k, 5) * Math.PI * 2;
    const r = 0.2 + pick(k, 6) * 0.85;
    ball(0.04, HAIL, CX + Math.cos(a) * r, G, CZ + Math.sin(a) * r * 0.8, { delay: 1.2 + k * 0.02 });
  }

  // The TV camera on its tripod, pointed at him, the light on.
  const TX = -1.6;
  const TZ = 1.0;
  [0, 2.1, 4.2].forEach((a, k) => limb(kit, [TX + Math.sin(a) * 0.3, G, TZ + Math.cos(a) * 0.3], [TX, G + 1.1, TZ], 0.02, 0.02, 0x2a2a34, { delay: 0.4 + k * 0.03 }));
  const aimAt = Math.atan2(-0.75 - TX, -0.05 - TZ);
  const body = box(0.26, 0.28, 0.55, 0x2a2c38, TX, G + 1.1, TZ, { delay: 0.5, rotation: [0, aimAt, 0] });
  decorate(body, new CylinderGeometry(0.1, 0.11, 0.16, 14).rotateX(Math.PI / 2), 0x14121c, [[0, 0.14, 0.33]]);
  decorate(body, new BoxGeometry(0.16, 0.1, 0.1), 0x3a3c4a, [[0, 0.33, -0.1]]);
  const tally = add(new SphereGeometry(0.04, 10, 8), MAGENTA, TX, G + 1.38, TZ, { delay: 0.6, flat: true, noInk: true });
  cylinder(0.02, 0.02, 0.06, 0x14121c, TX, G + 1.38, TZ, { delay: 0.58 }, 6);

  tick((t) => {
    stones.forEach(({ stone, at, phase }) => {
      const u = (t * 0.9 + phase) % 1;
      stone.position.set(at[0], G + (1 - u) * (cloudAt.y - 0.5 - G), at[2]);
    });
    cloud.forEach((part, k) => (part.position.y = cloudRest[k] + Math.sin(t * 1.3 + k) * 0.03));
    const strike = t === 0 || Math.floor(t * 5) % 9 === 0;
    bolt.forEach((piece) => (piece.visible = strike));
    spark.rotation.y = t * 3;
    rays.forEach((piece, k) => (piece.visible = t === 0 || Math.floor(t * 6 + k) % 3 !== 0));
    thugs.forEach((one, j) => one.parts.forEach((part, i) => (part.position.x = shake[j][i] + Math.sin(t * 30 + j) * 0.01)));
    tally.visible = t === 0 || Math.floor(t * 1.5) % 2 === 0;
    light.visible = Math.floor(t * 6) % 23 !== 5;
  });

  return { width: 4.9, height: 4.4, lookY: 1.6 };
}
