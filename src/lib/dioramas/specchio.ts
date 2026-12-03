import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, OctahedronGeometry, Path, Shape, SphereGeometry, TorusGeometry } from "three";
import { CYAN, MAGENTA, YELLOW, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/** A round-topped outline from y = base, `w` wide and reaching y = h. */
function arched(path: Shape | Path, w: number, h: number, base: number): void {
  path.moveTo(-w / 2, base);
  path.lineTo(w / 2, base);
  path.lineTo(w / 2, h - w / 2);
  path.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
  path.lineTo(-w / 2, base);
}

/** A standing mirror's frame facing +z, or (`pane`) the glass that fills it. */
function mirror(width: number, height: number, border: number, pane = false): ExtrudeGeometry {
  const shape = new Shape();
  if (pane) arched(shape, width - 2 * border, height - border, border);
  else {
    arched(shape, width, height, 0);
    const hole = new Path();
    arched(hole, width - 2 * border, height - border, border);
    shape.holes.push(hole);
  }
  const depth = pane ? 0.02 : 0.09;
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 }).translate(0, 0, -depth / 2);
}

/** A flat splinter of glass, roughly centred on its middle. */
function splinter(a: number, b: number): ExtrudeGeometry {
  const shape = new Shape();
  shape.moveTo(-a / 2, -b / 3);
  shape.lineTo(a / 2, -b / 4);
  shape.lineTo(-a * 0.1, (2 * b) / 3);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: false });
}

/**
 * Specchio (P382): the leading lady of the Guitti on their travelling stage, before a painted
 * backdrop of the bay: she steps out through the gilt frame of a mirror whose glass has just
 * burst, one hand reaching for us, while the shards hang round her with her face in every one;
 * across the stage the mirror she went into still ripples. A knife thrown at her strikes a
 * shard and flies straight back. The price: she is fragile as glass, hairline cracks across her
 * cheeks.
 */
export function specchio(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const GOLD = 0xd8b04a;
  const GLASS = 0xb4ecfa;
  const SKIN = 0xb98a64;
  const HAIR = 0x1a1216;
  const DARK = 0x23222b;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x3a2e2c, 0x261e1c, 0.3);

  // The stage: a painted bay on the backdrop, footlights along the front, a costume rack.
  const backdrop = box(3.2, 2.7, 0.06, 0x2a2a4c, 0, G, -1.55, { delay: 0.1, ink: 1.02 });
  decorate(backdrop, new BoxGeometry(3.2, 0.5, 0.01), 0x1d3a5c, [[0, 0.3, 0.035]]);
  decorate(backdrop, new CylinderGeometry(0.12, 0.85, 0.75, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.02), 0x4a2e5e, [[0.55, 0.92, 0.04]]);
  decorate(backdrop, new BoxGeometry(0.2, 0.05, 0.01), MAGENTA, [[0.55, 1.29, 0.05]]);
  decorate(backdrop, new CylinderGeometry(0.2, 0.2, 0.01, 22).rotateX(Math.PI / 2), 0xe8dcb0, [[-0.85, 2.05, 0.04]]);
  decorate(backdrop, new BoxGeometry(3.24, 0.08, 0.02), 0x5e4a3a, [
    [0, 2.66, 0.04],
    [0, 0.04, 0.04],
    [0, 2.66, -0.04],
    [0, 0.04, -0.04],
    [0, 1.35, -0.04],
  ]);
  decorate(backdrop, new BoxGeometry(0.08, 2.7, 0.02), 0x5e4a3a, [
    [-1.2, 1.35, -0.04],
    [0, 1.35, -0.04],
    [1.2, 1.35, -0.04],
    [-0.6, 0.7, -0.045, 1.0],
    [0.6, 2.0, -0.045, -1.0],
  ]);
  const trough = box(2.6, 0.1, 0.16, DARK, 0, G, 1.55, { delay: 0.2 });
  decorate(trough, new SphereGeometry(0.05, 10, 8), YELLOW, [-1.1, -0.73, -0.37, 0, 0.37, 0.73, 1.1].map((x) => [x, 0.11, -0.02] as Point));
  [1.05, 1.85].forEach((x) => cylinder(0.025, 0.025, 1.85, DARK, x, G, -0.9, { delay: 0.25 }, 8));
  box(0.92, 0.035, 0.035, DARK, 1.45, G + 1.82, -0.9, { delay: 0.28, noInk: true });
  [MAGENTA, 0x1f7f9c, 0x6a5a8a].forEach((color, i) => box(0.18, 0.95 - i * 0.12, 0.34, color, 1.22 + i * 0.23, G + 0.8 + i * 0.12, -0.9, { delay: 0.3 + i * 0.03 }));

  // The mirror she went into, across the stage: its glass still ripples.
  const turnA = 0.6;
  add(mirror(0.95, 2.1, 0.1), GOLD, -1.4, G, -0.75, { delay: 0.3, rotation: [0, turnA, 0] });
  const pane = add(mirror(0.95, 2.1, 0.1, true), GLASS, -1.4, G + 0.1, -0.75, { delay: 0.34, flat: true, noInk: true, rotation: [0, turnA, 0] });
  decorate(pane, new TorusGeometry(0.18, 0.014, 6, 30), CYAN, [
    [0, 0.95, 0.016],
    [0, 0.95, 0.016],
  ]);
  const ripples = pane.children.slice(1);

  // The mirror she comes out of: an empty gilt frame, a few jagged pieces still in its edges.
  const BX = 0.1;
  const BZ = -0.1;
  const turnB = 0.3;
  const frame = add(mirror(1.15, 2.6, 0.11), GOLD, BX, G, BZ, { delay: 0.4, rotation: [0, turnB, 0] });
  decorate(frame, splinter(0.34, 0.5), GLASS, [
    [-0.36, 0.3, 0, 0.3],
    [0.4, 1.05, 0, 2.4],
    [-0.3, 2.15, 0, -1.9],
    [0.3, 2.3, 0, 3.6],
  ]);

  // Specchio, mid-step through the frame, reaching for us.
  const actress = figure(kit, {
    x: BX + 0.06,
    z: BZ + 0.2,
    y: G,
    facing: turnB,
    height: 2.4,
    build: "slim",
    skin: SKIN,
    hair: { style: "bun", color: HAIR },
    face: { mouth: "smirk", brows: "calm", marks: 0xd8f4ff },
    top: { kind: "dress", color: 0xa9adbb },
    shoes: 0x2a2630,
    arms: [
      [-0.4, 1.95, 0.8],
      [0.5, 1.15, -0.42],
    ],
    legs: "stride",
    delay: 0.8,
  });
  cylinder(0.12, 0.13, 0.12, 0xa9adbb, ...actress.at(0, 1.74, 0), { delay: 1.3 });
  [-1, 1].forEach((side) => ball(0.03, 0xf4f0e6, ...actress.at(side * 0.2, 1.93, 0.02), { delay: 1.5 }));

  // The shards hanging round her, each with her face in it.
  const shards = (
    [
      [-0.85, 2.35, 0.55, 0.36, 0.5],
      [-1.2, 1.55, 0.7, 0.3, 0.44],
      [-0.75, 0.75, 1.05, 0.28, 0.4],
      [0.95, 2.5, 0.45, 0.34, 0.48],
      [1.25, 1.6, 0.55, 0.32, 0.46],
      [0.95, 0.8, 1.0, 0.3, 0.42],
      [-0.25, 2.95, 0.35, 0.26, 0.38],
      [0.45, 0.45, 1.35, 0.24, 0.34],
    ] as const
  ).map(([x, y, z, a, b], k) => {
    const tilt = (k % 2 ? 1 : -1) * (0.2 + (k % 3) * 0.15);
    const shard = add(splinter(a, b), GLASS, x, G + y, z, { delay: 1.6 + k * 0.04, flat: true, rotation: [0.1, 0.35 + (k % 3) * 0.12 - 0.12, tilt] });
    decorate(shard, new SphereGeometry(0.07, 10, 8).scale(0.95, 1.1, 0.1), HAIR, [[-0.03, b / 3 + 0.03, 0.02]]);
    decorate(shard, new SphereGeometry(0.052, 10, 8).scale(0.8, 1, 0.1), SKIN, [[-0.03, b / 3, 0.026]]);
    decorate(shard, new BoxGeometry(0.03, 0.008, 0.01), MAGENTA, [[-0.03, b / 3 - 0.03, 0.033]]);
    return { shard, y: G + y, tilt };
  });

  // A knife thrown at her: it strikes the shard on her left and flies back where it came from.
  const target: Point = [1.25, G + 1.75, 0.6];
  const from: Point = [1.75, G + 2.2, 1.65];
  const back: Point = [0.9, G + 2.75, 1.9];
  const knife = box(0.5, 0.07, 0.02, 0xd8dde8, ...from, { delay: 1.8 });
  decorate(knife, new BoxGeometry(0.18, 0.09, 0.04), 0x5a1e30, [[-0.31, 0.035, 0]]);
  decorate(knife, new BoxGeometry(0.03, 0.16, 0.05), 0x8a8e98, [[-0.22, 0.035, 0]]);
  const flash = add(new OctahedronGeometry(0.14).scale(1, 1, 0.2), YELLOW, ...target, { delay: 1.9, flat: true, noInk: true, rotation: [0, 0.35, 0] });

  tick((t) => {
    ripples.forEach((ring, k) => {
      const u = (t * 0.45 + k * 0.5) % 1;
      ring.scale.setScalar(0.3 + u * 1.3);
      ring.visible = u < 0.9;
    });
    shards.forEach(({ shard, y, tilt }, k) => {
      shard.position.y = y + Math.sin(t * 1.1 + k * 1.7) * 0.04;
      shard.rotation.z = tilt + Math.sin(t * 0.7 + k) * 0.08;
    });
    const u = (t * 0.4 + 0.25) % 1;
    const [a, b, s] = u < 0.5 ? [from, target, u / 0.5] : [target, back, (u - 0.5) / 0.5];
    knife.position.set(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s);
    knife.rotation.set(0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0);
    flash.visible = Math.abs(u - 0.5) < 0.06;
  });

  return { width: 4.9, height: 4.5, lookY: 1.55 };
}
