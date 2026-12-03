import { BoxGeometry, Group, TorusGeometry, Vector3 } from "three";
import { MAGENTA, cable, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { bollard, facade, floor, ring, wallLantern } from "@/lib/diorama-props";

/**
 * Rischio (P406): on an old-town pavement at night the Agenzia's head of risk, lean, hawk-nosed,
 * grey at the temples, dark suit and loosened tie, eyes lit magenta with what he has already
 * seen, yanks a passer-by in a green coat back by the shoulder: above her the shop's iron sign
 * hangs by one chain, swinging, and its glowing ghost falls again and again onto the spot where
 * she was standing. The price: he knows everything and does nothing with his hands, so the
 * briefcase he let go of lies burst open on the cobbles, policies everywhere.
 */
export function rischio(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick } = kit;
  const IRON = 0x23222b;
  const F = octagonBase(kit, 0x1d1b26);
  const G = floor(kit, F, 0.06, 0x3a3f4e, 0x262a35, 0.32);

  // The shop: a house front, its window lit, a lantern, a bollard on the kerb.
  const front = facade(kit, -0.5, -1.45, G, 0.1, { width: 2.2, height: 2.9, color: 0x4a3a5a, windows: 3, floors: 2, door: true });
  decorate(front, new BoxGeometry(0.7, 0.5, 0.012), 0x16c8ff, [[0.6, 0.55, 0.156]]);
  wallLantern(kit, 0.35, -1.3, G + 2.2, 0.3);
  bollard(kit, -1.5, 0.9, G, 0.4);

  // The iron sign: a bracket out of the wall ending in a crossbar; the left chain has snapped and
  // the board hangs by its top right corner from the other.
  const SX = -1.1;
  box(0.05, 0.05, 1.0, IRON, SX, G + 2.5, -0.8, { delay: 0.3 });
  const bracket = box(0.03, 0.03, 0.75, IRON, SX, G + 2.12, -0.95, { delay: 0.32, rotation: [-0.5, 0, 0] });
  decorate(bracket, new TorusGeometry(0.07, 0.01, 6, 14).rotateY(Math.PI / 2), IRON, [[0, 0.1, 0.15]]);
  box(0.8, 0.04, 0.04, IRON, SX, G + 2.46, -0.33, { delay: 0.34 });
  cylinder(0.012, 0.012, 0.16, IRON, SX - 0.36, G + 2.32, -0.33, { delay: 0.44, rotation: [0, 0, 0.35], noInk: true }, 5);
  const hang: Point = [SX + 0.36, G + 2.48, -0.33];
  const swing = new Group();
  swing.position.set(...hang);
  // Hung by one corner, the board settles with its centre nearly under the chain.
  const TILT = 0.7;
  const BOARD: Point = [0.047, -0.914, 0];
  const board = box(0.72, 0.5, 0.05, 0x3a2a3a, ...BOARD, { delay: 0.4, rotation: [0, 0, TILT] });
  decorate(board, new BoxGeometry(0.62, 0.035, 0.06), 0xe8dcc0, [
    [0, 0.05, 0],
    [0, 0.45, 0],
  ]);
  decorate(board, new TorusGeometry(0.11, 0.028, 6, 16), 0xe8dcc0, [[0, 0.25, 0.03]]);
  const chain = box(0.012, 0.3, 0.012, IRON, 0, -0.3, 0, { delay: 0.42, noInk: true });
  board.parent?.add(swing);
  [board, chain].forEach((part) => swing.add(part));

  // The ghost of what is about to happen: the board's outline falling onto the pavement.
  const ghost = new Group();
  const bars: [number, number, number, number][] = [
    [0.36, 0.25, 0.035, 0.53],
    [-0.36, 0.25, 0.035, 0.53],
    [0, 0.5, 0.76, 0.035],
    [0, 0, 0.76, 0.035],
  ];
  bars.forEach(([x, y, w, h], i) => ghost.add(box(w, h, 0.02, MAGENTA, x, y - h / 2, 0, { delay: 1.4 + i * 0.02, flat: true, noInk: true })));
  ghost.add(add(new TorusGeometry(0.11, 0.015, 6, 16), MAGENTA, 0, 0.14, 0, { delay: 1.5, flat: true, noInk: true }));
  swing.parent?.add(ghost);
  const impact: Point = [SX, G + 0.01, -0.33];
  const mark = ring(kit, impact, 0.42, MAGENTA, 1.5);

  // The passer-by, yanked off balance: built upright, then tipped back towards him.
  const passer = figure(kit, {
    x: 0.15,
    z: 0.25,
    y: G,
    facing: -0.2,
    height: 2.25,
    skin: 0xd8a888,
    hair: { style: "curly", color: 0x2a1e24 },
    face: { mouth: "open", brows: "raised" },
    top: { kind: "coat", color: 0x2a6a5a, accent: 0x1e3a36 },
    bottom: { kind: "trousers", color: 0x23263a },
    shoes: 0x2a2026,
    arms: [
      [-0.55, 1.75, 0.35],
      [0.45, 1.1, 0.35],
    ],
    legs: "stride",
    delay: 0.7,
  });
  const bagAt = passer.at(0.34, 0.95, 0.05);
  const bag = box(0.24, 0.2, 0.08, 0x5a3a2a, bagAt[0], bagAt[1], bagAt[2], { delay: 1.0, rotation: [0, -0.2, 0] });
  const strap = cable(kit, [passer.at(0.34, 1.15, 0.05), passer.at(0.15, 1.5, 0.18), passer.at(-0.22, 1.66, 0.1)], 0.015, 0x3a2a20, 1.05);
  const stumble = new Group();
  const pivot = new Vector3(0.15, G, 0.25);
  stumble.position.copy(pivot);
  bag.parent?.add(stumble);
  [...passer.parts, bag, strap].forEach((part) => {
    part.position.sub(pivot);
    stumble.add(part);
  });
  stumble.rotation.set(0.1, 0, -0.22);
  const shoulder = new Vector3(...passer.at(0.36, 1.62, -0.02)).sub(pivot).applyEuler(stumble.rotation).add(pivot);

  // Rischio, pulling her back with his only effort of the day.
  const X = 1.45;
  const Z = 0.5;
  const facing = -0.35;
  const toLocal = (p: Vector3): Point => {
    const dx = p.x - X;
    const dz = p.z - Z;
    return [dx * Math.cos(facing) - dz * Math.sin(facing), p.y - G, dx * Math.sin(facing) + dz * Math.cos(facing)];
  };
  figure(kit, {
    x: X,
    z: Z,
    y: G,
    facing,
    height: 2.4,
    build: "slim",
    skin: 0xd8b094,
    hair: { style: "short", color: 0x55555e },
    face: { mouth: "open", brows: "worried", eyes: MAGENTA, glow: true, marks: 0xb08a78 },
    top: { kind: "suit", color: 0x3a3e48, accent: 0xd8d4cc, tie: 0x23222b },
    bottom: { kind: "trousers", color: 0x3a3e48 },
    shoes: 0x1e1c22,
    arms: [toLocal(shoulder), [0.55, 1.15, -0.35]],
    legs: "wide",
    delay: 0.9,
  });

  // The briefcase, burst open, and its policies on the cobbles.
  box(0.42, 0.08, 0.3, 0x3a2620, 1.1, G, 1.25, { delay: 1.2, rotation: [0, 0.4, 0] });
  box(0.42, 0.3, 0.04, 0x3a2620, 1.15, G + 0.06, 1.05, { delay: 1.22, rotation: [-1.1, 0.4, 0] });
  [
    [0.6, 1.05, 0.3],
    [0.7, 1.45, -0.5],
    [1.5, 0.75, 0.9],
    [0.35, 1.3, 1.4],
    [1.45, 1.1, 0.1],
  ].forEach(([x, z, turn], i) => box(0.22, 0.008, 0.3, 0xf0ece0, x, G + 0.01 + i * 0.004, z, { delay: 1.25 + i * 0.03, rotation: [0, turn, 0] }));

  tick((t) => {
    swing.rotation.z = Math.sin(t * 2.2) * 0.1;
    // The ghost: drops from the sign to the pavement, lies there a moment, and starts again.
    const u = (t * 0.55 + 0.45) % 1;
    const fall = Math.min(1, u / 0.6) ** 2;
    const top = hang[1] + BOARD[1];
    ghost.position.set(hang[0] + BOARD[0] - fall * 0.35, top + (impact[1] + 0.05 - top) * fall, hang[2] + fall * 0.2);
    ghost.rotation.set(-1.35 * fall, 0, TILT * (1 - fall));
    ghost.visible = u < 0.85;
    mark.children[0].scale.setScalar(0.85 + Math.sin(t * 5) * 0.08);
  });

  return { width: 4.9, height: 4.4, lookY: 1.45 };
}
