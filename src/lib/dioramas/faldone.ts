import { BoxGeometry, Group, OctahedronGeometry, TorusGeometry, Vector3 } from "three";
import { MAGENTA, YELLOW, archMouth, archedWall, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot`, to move or tilt them as one. */
function rig(parts: Group[], pivot: Point): Group {
  const group = new Group();
  group.position.set(...pivot);
  parts[0].parent?.add(group);
  for (const part of parts) {
    part.position.sub(group.position);
    group.add(part);
  }
  return group;
}

/**
 * Faldone (P388): the Convitto's archivist in the cloister of the old charterhouse at night,
 * grey beard and moss-green cardigan, his reading glasses on a cord: he raises both arms and a
 * storm of papers and books whirls round him on magenta trails, while a ram of books stacked
 * spine to spine slams again and again into a thug in a hoodie, who goes over backwards; his
 * mate is already buried under a pile of files, only his trainers showing. The price: he has an
 * old man's arms and legs, so he does it all from his armchair, slippers on, his cane propped
 * against it.
 */
export function faldone(kit: Kit): Framing {
  const { add, box, decorate, tick } = kit;
  const STONE = 0x4a4a6a;
  const PAPER = 0xf0e8d0;
  const BOOKS = [MAGENTA, 0x1f7f9c, 0x7a2a3a, 0x2c3f6c, 0x5a3a6a, 0x23707e, 0x8a5a3a];
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x34324a, 0x24223a, 0.5);

  // The cloister: two arches of the charterhouse, the dark garden beyond.
  [-0.75, 0.75].forEach((x, i) => {
    add(archedWall(1.5, 2.7, 0.3, { x: 0, half: 0.45, spring: 1.3 }), STONE, x, G, -1.55, { delay: 0.1 + i * 0.04, ink: 1.02 });
    add(archMouth(0.45, 1.3), 0x16262a, x, G, -1.72, { delay: 0.14, flat: true, noInk: true });
  });

  // Faldone in his armchair, arms up.
  const facing = 0.6;
  const keeper = figure(kit, {
    x: -0.85,
    z: 0.15,
    y: G,
    facing,
    height: 2.3,
    build: "slim",
    skin: 0xe0b8a0,
    hair: { style: "wild", color: 0xc0c4cc },
    face: { mouth: "frown", brows: "angry", beard: "full", beardColor: 0xc0c4cc },
    top: { kind: "jacket", color: 0x4a5a2a, accent: 0x3a4a22 },
    bottom: { kind: "trousers", color: 0x4a4a52 },
    shoes: 0x7a2a3a,
    arms: [
      [-0.75, 2.15, 0.25],
      [0.75, 2.2, 0.25],
    ],
    legs: "sit",
    delay: 0.8,
  });
  const torso = keeper.parts[7];
  decorate(torso, new BoxGeometry(0.11, 0.11, 0.01), 0x8a4a40, [[0, 0.6, 0.19, Math.PI / 4]]);
  decorate(torso, new BoxGeometry(0.03, 0.03, 0.01), 0xe8dcc0, [
    [0, 0.42, 0.205],
    [0, 0.3, 0.208],
    [0, 0.18, 0.21],
  ]);
  decorate(torso, new TorusGeometry(0.045, 0.01, 6, 16), 0x2a2620, [
    [-0.06, 0.28, 0.215],
    [0.06, 0.28, 0.215],
  ]);
  decorate(torso, new BoxGeometry(0.008, 0.36, 0.008), 0x2a2620, [
    [-0.1, 0.45, 0.205, -0.25],
    [0.1, 0.45, 0.205, 0.25],
  ]);
  const turn: [number, number, number] = [0, facing, 0];
  const seat = box(0.78, 0.5, 0.66, 0x2a5a6a, ...keeper.at(0, 0, -0.06), { delay: 0.3, rotation: turn });
  decorate(seat, new BoxGeometry(0.7, 0.06, 0.6), 0x34707e, [[0, 0.5, 0.02]]);
  box(0.78, 1.15, 0.18, 0x2a5a6a, ...keeper.at(0, 0, -0.42), { delay: 0.32, rotation: turn });
  [-1, 1].forEach((side) => box(0.13, 0.75, 0.66, 0x23505e, ...keeper.at(side * 0.45, 0, -0.06), { delay: 0.34, rotation: turn }));
  const cane = keeper.at(-0.62, 0, 0.32);
  box(0.035, 0.95, 0.035, 0x3e3028, ...cane, { delay: 0.4, rotation: [0, facing, 0.12] });
  add(new TorusGeometry(0.07, 0.018, 6, 12, Math.PI), 0x3e3028, cane[0] - 0.12, cane[1] + 0.9, cane[2], { delay: 0.42, rotation: [0, facing, 0.12] });

  // The thug the ram is hitting, going over backwards.
  const thugFacing = -1.1;
  const thug = figure(kit, {
    x: 1.15,
    z: 0.05,
    y: G,
    facing: thugFacing,
    height: 2.35,
    skin: 0xa87a5a,
    hair: { style: "short", color: 0x1a1414 },
    headwear: { kind: "cap", color: 0x2a2a3a },
    face: { mouth: "open", brows: "worried" },
    top: { kind: "hoodie", color: 0x3a2a4a, accent: 0x4a3a5a },
    bottom: { kind: "trousers", color: 0x23262e },
    shoes: 0xe0dccf,
    arms: [
      [-0.6, 2.1, -0.15],
      [0.62, 2.15, -0.05],
    ],
    legs: "stride",
    delay: 1.0,
  });
  const heel = thug.at(0, 0, -0.35);
  const fall = rig(thug.parts, heel);
  const backAxis = new Vector3(Math.cos(thugFacing), 0, -Math.sin(thugFacing));
  const lean = 0.24;

  // The ram: books stacked spine to spine, from near his chair to the thug's chest.
  const from = new Vector3(-0.25, G + 1.45, 0.25);
  const pivot = new Vector3(...heel);
  const to = new Vector3(...thug.at(0, 1.45, 0.22)).sub(pivot).applyAxisAngle(backAxis, -lean).add(pivot);
  const along = to.clone().sub(from);
  const span = along.length();
  along.normalize();
  const yaw = Math.atan2(-along.z, along.x);
  const books = Array.from({ length: 8 }, (_, k) => {
    const at = from.clone().addScaledVector(along, (k + 0.5) * (span / 8));
    const tall = 0.36 + (k % 3) * 0.05;
    const book = box(span / 8 - 0.015, tall, 0.3 - (k % 2) * 0.04, BOOKS[k % BOOKS.length], at.x, at.y - tall / 2, at.z, { delay: 1.5 + k * 0.03, rotation: [0, yaw, (k % 2 ? 1 : -1) * 0.05] });
    decorate(book, new BoxGeometry(span / 8 - 0.04, 0.012, 0.26), PAPER, [[0, tall + 0.002, 0]]);
    return book;
  });
  const ram = rig(books, [from.x, from.y, from.z]);
  // The flash where the ram lands.
  const hit = to.clone().addScaledVector(along, 0.28);
  const flash = add(new OctahedronGeometry(0.26).scale(1, 1, 0.15), YELLOW, hit.x, hit.y - 0.26, hit.z, { delay: 1.8, flat: true, noInk: true, rotation: [0, 0.35, 0] });
  decorate(flash, new OctahedronGeometry(0.2).scale(1, 1, 0.15), YELLOW, [[0, 0.26, 0, Math.PI / 4]]);

  // The storm: loose sheets and open books whirling round him on magenta trails.
  const centre = keeper.at(0, 0, 0);
  const sheets = Array.from({ length: 12 }, (_, k) => ({
    part: k % 4 === 3 ? box(0.3, 0.05, 0.22, BOOKS[k % BOOKS.length], 0, G, 0, { delay: 1.7 + k * 0.02 }) : box(0.2, 0.008, 0.26, PAPER, 0, G, 0, { delay: 1.7 + k * 0.02 }),
    r: 1.1 + (k % 3) * 0.14,
    y: k % 4 === 1 ? 0.95 + (k % 3) * 0.08 : 2.0 + ((k * 5) % 7) * 0.14,
    phase: k * 0.52,
  }));
  const trails = [0, 1].map((k) =>
    add(new TorusGeometry(1.1 + k * 0.22, 0.02, 6, 40, Math.PI * 0.9).rotateX(Math.PI / 2), MAGENTA, centre[0], G + 2.05 + k * 0.55, centre[2], { delay: 1.8 + k * 0.05, flat: true, noInk: true }),
  );
  trails.forEach((trail) => (trail.rotation.order = "YXZ"));

  // His mate, already filed: a pile of folders with only his trainers sticking out.
  [
    [0.55, 0.5, 0.0],
    [0.5, 0.42, 0.3],
    [0.45, 0.36, -0.25],
    [0.38, 0.3, 0.6],
  ].forEach(([w, d, turn], k) => box(w, 0.1, d, k % 2 ? 0x7a2a3a : 0x2c3f6c, 0.75 + k * 0.03, G + k * 0.1, 1.2 - k * 0.02, { delay: 0.6 + k * 0.04, rotation: [0, turn, 0] }));
  [-0.08, 0.1].forEach((dx) => box(0.12, 0.12, 0.24, 0xe0dccf, 1.12 + dx, G, 1.48, { delay: 0.8, rotation: [0, 0.5, -0.3] }));
  decorate(box(0.36, 0.02, 0.27, PAPER, 0.55, G + 0.4, 1.15, { delay: 0.9, rotation: [0.1, 0.4, 0.15] }), new BoxGeometry(0.06, 0.004, 0.06), YELLOW, [[0.1, 0.022, 0.06]]);

  tick((t) => {
    const thrust = Math.max(0, Math.cos(t * 2.2)) ** 3;
    ram.position.set(from.x + along.x * thrust * 0.28, from.y + along.y * thrust * 0.28, from.z + along.z * thrust * 0.28);
    fall.quaternion.setFromAxisAngle(backAxis, -(lean + thrust * 0.14));
    flash.visible = thrust > 0.45;
    flash.children.forEach((child) => child.scale.setScalar(0.6 + thrust * 0.5));
    sheets.forEach(({ part, r, y, phase }, k) => {
      const a = t * 1.1 + phase;
      part.position.set(centre[0] + Math.cos(a) * r, G + y + Math.sin(t * 1.4 + k) * 0.12, centre[2] + Math.sin(a) * r);
      part.rotation.set(t * 1.3 + k, -a, 0.4 + Math.sin(t + k) * 0.3);
    });
    trails.forEach((trail, k) => trail.rotation.set(k ? 0.2 : -0.15, -t * 1.1 - k * 2, 0));
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
