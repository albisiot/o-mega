import { BoxGeometry, CylinderGeometry, Group, type Object3D, SphereGeometry, Vector3 } from "three";
import { INK, YELLOW, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, skyline } from "@/lib/diorama-props";

/**
 * Arnia (P368): on the tiled roofs of the old town at night the Agenzia's beekeeper, in her white
 * suit and wide hat with the veil rolled up, her long black braid flying, runs at us and throws a
 * punch: her swarm has massed into a giant fist of bees that strikes ahead of her own, more bees
 * streaming into it and buzzing round her hives. The price: she hates machines and won't fight
 * bare-handed, so the only machine on her roof is an old television she has let the bees turn
 * into a hive, honeycomb spilling out of its broken screen.
 */
export function arnia(kit: Kit): Framing {
  const { add, box, ball, decorate, tick } = kit;
  const SUIT = 0xe8e6e0;
  const HONEY = 0xffb000;
  const F = octagonBase(kit, 0x1d1a24);
  const G = floor(kit, F, 0.06, 0x3a2a3a, 0x281c28, 0.35);

  // The roof: a parapet, the city beyond, two hives and the television turned hive.
  box(3.0, 0.45, 0.2, 0x4a3a4a, 0, G, -1.6, { delay: 0.1 });
  skyline(kit, -1.85, G, 0.15, [0x2a2f4a, 0x3a2a4a, 0x22344a], -1.3, 1.3);
  [
    [-1.4, -0.95, 0x7fc8d8],
    [-0.8, -1.2, 0xd8e4ea],
  ].forEach(([x, z, color], i) => {
    const d = 0.3 + i * 0.08;
    box(0.5, 0.18, 0.4, 0x2a2430, x, G, z, { delay: d });
    const lower = box(0.46, 0.3, 0.38, color, x, G + 0.18, z, { delay: d + 0.04 });
    decorate(lower, new BoxGeometry(0.22, 0.03, 0.01), INK, [[0, 0.05, 0.192]]);
    box(0.46, 0.26, 0.38, i ? 0x7fc8d8 : 0xd8e4ea, x, G + 0.48, z, { delay: d + 0.07 });
    box(0.54, 0.06, 0.46, 0x4a3a4a, x, G + 0.74, z, { delay: d + 0.1 });
  });
  const tv = box(0.62, 0.5, 0.5, 0x5a5a66, 1.25, G, -1.0, { delay: 0.45, rotation: [0, -0.4, 0] });
  decorate(tv, new BoxGeometry(0.44, 0.34, 0.01), 0x141420, [[-0.05, 0.25, 0.252]]);
  decorate(tv, new CylinderGeometry(0.03, 0.03, 0.02, 10).rotateX(Math.PI / 2), 0x2a2a34, [
    [0.24, 0.32, 0.255],
    [0.24, 0.2, 0.255],
  ]);
  const comb = new CylinderGeometry(0.06, 0.06, 0.05, 6).rotateX(Math.PI / 2);
  [
    [-0.12, 0.3],
    [0.0, 0.33],
    [-0.06, 0.2],
    [0.06, 0.22],
    [-0.12, 0.1],
    [0.0, 0.09],
    [-0.06, -0.02],
  ].forEach(([dx, dy], k) => {
    const p = new Vector3(dx - 0.05, dy, 0.27).applyAxisAngle(new Vector3(0, 1, 0), -0.4);
    add(comb.clone(), k % 3 ? HONEY : 0xffd65a, 1.25 + p.x, G + Math.max(0, dy), -1.0 + p.z, { delay: 0.5 + k * 0.02, rotation: [0, -0.4, 0] });
  });
  box(0.2, 0.25, 0.02, 0x2a2a34, 1.33, G + 0.5, -1.05, { delay: 0.5, rotation: [0, -0.4, 0.5] });

  // Arnia, running at us, her right fist thrown forward.
  const facing = -0.15;
  const runner = figure(kit, {
    x: 0.55,
    z: 0.05,
    y: G,
    facing,
    height: 2.35,
    build: "normal",
    skin: 0x8a5a3a,
    hair: { style: "short", color: 0x141016 },
    face: { mouth: "frown", brows: "angry" },
    headwear: { kind: "hat", color: 0xece8dc, accent: 0xc8c2b4 },
    top: { kind: "jacket", color: SUIT, accent: 0xc8c6c0 },
    bottom: { kind: "trousers", color: SUIT },
    shoes: 0xc8c4b8,
    gloves: 0xd8d4c8,
    arms: [[-0.36, 1.68, 0.62], "back"],
    legs: "stride",
    delay: 0.8,
  });
  // The veil rolled up round the crown of her hat.
  const crown = runner.at(0, runner.head[1] + runner.headRadius * 0.55 + 0.03, 0);
  add(new CylinderGeometry(0.22, 0.26, 0.1, 16, 1, true), 0x4a4a58, crown[0], crown[1], crown[2], { delay: 1.3 });
  // Her braid, flying out behind her shoulder.
  const braid = Array.from({ length: 8 }, (_, k) => {
    const p = runner.at(0.12 + k * 0.08, runner.head[1] - 0.12 - k * 0.035, -0.2 - k * 0.05);
    const r = 0.065 - k * 0.004;
    return ball(r, 0x141016, p[0], p[1] - r, p[2], { delay: 1.3 + k * 0.02 });
  });
  const braidRest = braid.map((part) => part.position.clone());

  // The fist of bees: a palm, four knuckles and a thumb, every one crawling with bees.
  const aim = 0.2;
  const ahead = new Vector3(Math.sin(aim), -0.08, Math.cos(aim)).normalize();
  const hand = new Vector3(...runner.hands[0]);
  const centre = hand.clone().addScaledVector(ahead, 0.8);
  const fist = new Group();
  (tv.parent as Object3D).add(fist);
  fist.position.copy(centre);
  fist.rotation.y = aim;
  const bee = new SphereGeometry(0.04, 6, 4).scale(1.5, 1, 1);
  const band = new BoxGeometry(0.02, 0.085, 0.085);
  const swarm: Group[] = [];
  const lump = (r: number, at: Point, count: number, delay: number) => {
    const part = add(new SphereGeometry(r, 14, 10), 0x8a6010, at[0], at[1] - r, at[2], { delay });
    const spots: Point[] = [];
    for (let k = 0; k < count; k++) {
      // A Fibonacci spiral over the sphere, keeping the side that faces out of the fist.
      const y = 1 - (2 * (k + 0.5)) / count;
      const a = k * 2.4;
      const s = Math.sqrt(1 - y * y);
      spots.push([Math.cos(a) * s * r, r + y * r, Math.sin(a) * s * r]);
    }
    decorate(part, bee, YELLOW, spots);
    decorate(part, band, INK, spots);
    fist.add(part);
    swarm.push(part);
  };
  // Seen from the front: a row of knuckles on top, the curled fingers below, the thumb across.
  lump(0.32, [0, 0, -0.12], 34, 1.5);
  [-0.27, -0.09, 0.09, 0.27].forEach((x, k) => {
    lump(0.12, [x, 0.14, 0.18], 8, 1.55 + k * 0.03);
    lump(0.1, [x * 0.95, -0.06, 0.24], 6, 1.6 + k * 0.03);
  });
  lump(0.1, [-0.12, -0.2, 0.3], 6, 1.7);
  lump(0.09, [0.06, -0.22, 0.32], 5, 1.72);
  const fistRest = fist.position.clone();

  // Bees streaming from her fist into the big one, and bees round the hives.
  const flyer = (at: Point, delay: number) => {
    const part = ball(0.045, YELLOW, at[0], at[1], at[2], { delay });
    decorate(part, band, INK, [[0, 0.045, 0]]);
    decorate(part, new BoxGeometry(0.06, 0.01, 0.04), 0xdff4ff, [
      [0, 0.09, -0.04],
      [0, 0.09, 0.04],
    ]);
    return part;
  };
  const stream = Array.from({ length: 10 }, (_, k) => {
    const p = hand.clone().lerp(centre, (k + 0.5) / 10);
    return flyer([p.x + Math.sin(k * 2.7) * 0.15, p.y + Math.cos(k * 1.9) * 0.15 - 0.04, p.z + Math.sin(k * 1.3) * 0.12], 1.6 + k * 0.02);
  });
  const streamRest = stream.map((part) => part.position.clone());
  const loose = Array.from({ length: 10 }, (_, k) => flyer([0, 0, 0], 1.7 + k * 0.02));

  tick((t) => {
    const punch = Math.max(0, Math.sin(t * 2.4)) * 0.25;
    fist.position.copy(fistRest).addScaledVector(ahead, punch);
    swarm.forEach((part, i) =>
      part.children.forEach((mesh, k) => {
        if (k > 1) mesh.rotation.z = Math.sin(t * 9 + k + i) * 0.5;
      }),
    );
    stream.forEach((part, k) => {
      const r = streamRest[k];
      part.position.set(r.x + Math.sin(t * 7 + k) * 0.04, r.y + Math.cos(t * 9 + k * 2) * 0.04, r.z + punch * ((k + 0.5) / 10));
    });
    loose.forEach((part, k) => {
      const a = t * (0.9 + (k % 3) * 0.25) + k * 0.63;
      const [cx, cz, r] = k < 6 ? [-1.1, -1.05, 0.45] : [1.2, -0.85, 0.35];
      part.position.set(cx + Math.cos(a) * r, G + 0.75 + Math.sin(a * 2 + k) * 0.18, cz + Math.sin(a) * r * 0.7);
      part.rotation.y = -a;
    });
    braid.forEach((part, k) => (part.position.y = braidRest[k].y + Math.sin(t * 8 - k * 0.8) * 0.012 * k));
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
