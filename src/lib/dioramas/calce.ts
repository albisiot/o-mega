import { BoxGeometry, DodecahedronGeometry, SphereGeometry, TorusGeometry } from "three";
import { MAGENTA, jag, limb, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, ring, volcanoBackdrop } from "@/lib/diorama-props";

/**
 * Calce (P358): the shoring mason of the Nucleo runs along the harbour's quay wall as it cracks,
 * dragging his left hand on it: behind him the old stone has set into smooth grey waves, ahead
 * of him the blocks still split along glowing cracks, one leans out over the water and chunks
 * drop into the sea. Grey stone spreads from his fingers in a ring at every step. He is slow,
 * as his price says: the snail on the wall ahead of him is keeping its lead.
 */
export function calce(kit: Kit): Framing {
  const { add, box, decorate, tick, motes } = kit;
  const OLD = 0x4a5068;
  const SET = 0x9aa0b0;
  const PALE = 0xc8ccd8;
  const F = octagonBase(kit, 0x1b1c28);
  const G = floor(kit, F, 0.06, 0x343846, 0x22252f, 0.45);

  // The sea behind the wall, a fishing boat, the volcano.
  volcanoBackdrop(kit, 0.35, -1.85, G, 0.1, 1.3);
  box(2.6, 0.02, 1.0, 0x0e3a4e, 0, G, -1.4, { delay: 0.08, noInk: true });
  box(0.7, 0.18, 0.26, 0x2a2238, -0.85, G, -1.45, { delay: 0.2 });
  box(0.02, 0.8, 0.02, 0x4a3a30, -0.9, G + 0.18, -1.45, { delay: 0.24, noInk: true });

  // The quay wall: set smooth behind his hand, still old and splitting ahead of it.
  const SEAM = -0.34;
  const WZ = -0.6;
  const H = 1.0;
  const set = box(SEAM + 1.95, H, 0.4, SET, (SEAM - 1.95) / 2, G, WZ, { delay: 0.2 });
  const waves: [number, number, number, number][] = [];
  for (let row = 0; row < 3; row++)
    for (let k = 0; k < 7; k++) waves.push([-0.72 + k * 0.23, 0.22 + row * 0.27, 0.205, (k + row) % 2 ? 0.45 : -0.45]);
  decorate(set, new BoxGeometry(0.26, 0.035, 0.01), PALE, waves);
  decorate(set, new BoxGeometry(SEAM + 1.95, 0.04, 0.42), PALE, [[0, H, 0]]);
  (
    [
      [SEAM, 0.5, 0],
      [0.53, 1.18, 0],
      [1.21, 1.95, -0.22],
    ] as Point[]
  ).forEach(([x0, x1, lean], i) => {
    const block = box(x1 - x0 - 0.02, H, 0.4, OLD, (x0 + x1) / 2, G, WZ, { delay: 0.25 + i * 0.05, rotation: [lean, 0, lean * 0.3] });
    decorate(block, new BoxGeometry(x1 - x0 - 0.05, 0.02, 0.01), 0x3a3f54, [[0, 0.5, 0.205]]);
  });
  const cracks = [
    zigzag(kit, jag([SEAM + 0.15, G + 0.02, WZ + 0.21], [SEAM + 0.3, G + H - 0.02, WZ + 0.21], 5, 0.06, 1), 0.03, MAGENTA, 0.5),
    zigzag(kit, jag([0.9, G + H - 0.02, WZ + 0.21], [0.8, G + 0.3, WZ + 0.21], 4, 0.07, 2), 0.03, MAGENTA, 0.55),
    zigzag(kit, jag([0.55, G + 0.01, WZ + 0.22], [1.5, G + 0.01, 0.9], 6, 0.12, 3), 0.035, MAGENTA, 0.6),
  ].flat();
  const chunk = add(new DodecahedronGeometry(0.11), OLD, 1.6, G + 0.9, -0.95, { delay: 0.7 });
  motes(10, 0x8a8ea0, 0.03, [0.6, G + 0.2, -0.5], [1.9, G + 1.4, 0.2], 0.9);

  // Calce, running along the wall, his left hand dragging on its top.
  const mason = figure(kit, {
    x: -0.5,
    z: 0.1,
    y: G,
    facing: 0.95,
    height: 2.45,
    build: "broad",
    skin: 0xd09878,
    hair: { style: "short", color: 0x9a9aa0 },
    face: { mouth: "frown", brows: "angry", beard: "stubble", beardColor: 0x9a9aa0, marks: 0xa05a48 },
    top: { kind: "jacket", color: 0xd8652a, accent: 0xb85020 },
    bottom: { kind: "trousers", color: 0xd8652a },
    shoes: 0x3a2c22,
    gloves: 0x8a90a0,
    belt: 0x5a4632,
    arms: [
      [-0.3, 1.45, 0.5],
      [0.55, 1.1, -0.2],
    ],
    legs: "stride",
    delay: 0.8,
  });
  // A broken nose; the builder's belt with pouches and a hammer.
  decorate(mason.headPart, new BoxGeometry(0.06, 0.05, 0.05), 0xb05a48, [[0.01, 0.22, 0.225]]);
  [-1, 1].forEach((s) => box(0.14, 0.16, 0.1, 0x6a5038, ...mason.at(s * 0.36, 0.92, 0.05), { delay: 1.3, rotation: [0, 0.95, 0] }));
  limb(kit, mason.at(-0.4, 0.98, -0.12), mason.at(-0.42, 0.6, -0.14), 0.025, 0.025, 0x5e4a3a, { delay: 1.32 });
  box(0.16, 0.06, 0.06, 0x8a8f9a, ...mason.at(-0.42, 0.98, -0.12), { delay: 1.34, rotation: [0, 0.95, 0] });

  // The stone setting from his fingers: grey crystals, and a ring spreading over the wall.
  const [, hand] = mason.hands;
  [0.07, 0.06, 0.05].forEach((s, i) => add(new DodecahedronGeometry(s), PALE, hand[0] - 0.08 - i * 0.12, G + H, WZ + 0.12 - i * 0.04, { delay: 1.5 + i * 0.03 }));
  const spread = ring(kit, [hand[0] - 0.1, G + 0.55 - 0.3, WZ + 0.21], 0.3, PALE, 1.6, true);

  // The price: the snail on the wall, still ahead of him.
  const shell = add(new SphereGeometry(0.07, 12, 10), 0xb08a5a, 0.25, G + H, WZ, { delay: 1.7 });
  decorate(shell, new TorusGeometry(0.04, 0.012, 6, 14), 0x7a5a3a, [[0, 0.07, 0.065]]);
  const body = add(new SphereGeometry(0.05, 10, 8).scale(2.2, 0.6, 0.8), 0x9aa090, 0.3, G + H, WZ, { delay: 1.72 });
  decorate(body, new BoxGeometry(0.01, 0.07, 0.01), 0x9aa090, [
    [0.1, 0.06, 0.02, -0.4],
    [0.1, 0.06, -0.02, -0.4],
  ]);

  tick((t) => {
    // The setting ring spreads and fades; a chunk drops into the sea; cracks flicker; the snail inches on.
    const u = (t / 1.6) % 1;
    spread.children[0].scale.setScalar(0.3 + u * 1.6);
    spread.visible = u < 0.85;
    const fall = (t / 2.2) % 1;
    chunk.position.set(1.6, G + 0.9 - fall * fall * 1.1, -0.95 - fall * 0.2);
    chunk.rotation.set(fall * 4, fall * 2, 0);
    chunk.visible = fall < 0.85;
    cracks.forEach((piece, i) => (piece.visible = Math.sin(t * 6 + i) > -0.6));
    const crawl = ((t * 0.02) % 0.3) - 0.05;
    shell.position.x = 0.25 + crawl;
    body.position.x = 0.3 + crawl;
  });

  return { width: 4.9, height: 4.2, lookY: 1.4 };
}
