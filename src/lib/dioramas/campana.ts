import { BoxGeometry, Group, LatheGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { CYAN, MAGENTA, ORANGE, archMouth, archedWall, cable, jag, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Campana (P370): at the top of a bell tower in a village on the volcano, the stocky bald bell
 * ringer in his brown wool cassock hangs from the bell rope with both hands and swings out over
 * the edge with the great bronze bell, while a bolt of lightning comes down out of the storm and
 * strikes its crown, sparks flying; through the arch behind, the volcano glows. The price: he has
 * been deaf for years and can't run, so the bell's peal rings out round him in magenta waves and
 * he doesn't hear a thing, cotton wool in his big ears.
 */
export function campana(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const STONE = 0x4a4f66;
  const WOOD = 0x5e4a3a;
  const BRONZE = 0xc07a30;
  const SKIN = 0xd8a080;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x3a3644, 0x26222e, 0.45);

  // The belfry: a wall with an arch on the night, the volcano through it, two piers for the bell.
  add(archedWall(2.9, 3.5, 0.3, { x: 0, half: 0.95, spring: 2.0 }), STONE, 0, G, -1.6, { delay: 0.1, ink: 1.02 });
  const sky = add(archMouth(0.95, 2.0), 0x1c2440, 0, G, -1.77, { delay: 0.12, noInk: true });
  const peak = new Shape();
  peak.moveTo(-0.95, 0.4);
  peak.lineTo(-0.15, 1.35);
  peak.lineTo(0.15, 1.35);
  peak.lineTo(0.95, 0.4);
  peak.lineTo(0.95, 0);
  peak.lineTo(-0.95, 0);
  decorate(sky, new ShapeGeometry(peak), 0x3a2a40, [[0, 0, 0.022]]);
  decorate(sky, new BoxGeometry(0.26, 0.05, 0.01), ORANGE, [[0, 1.36, 0.025]]);
  decorate(sky, new BoxGeometry(0.06, 0.04, 0.01), 0x9fe8ff, [-0.6, -0.35, 0.3, 0.55, -0.1].map((x, k) => [x, 0.12 + (k % 2) * 0.12, 0.025] as Point));
  [-1.3, 1.3].forEach((x, i) => box(0.35, 3.55, 0.35, STONE, x, G, -0.85, { delay: 0.15 + i * 0.03 }));
  box(2.95, 0.12, 0.12, 0x3a3f52, 0, G + 3.34, -0.85, { delay: 0.2 });
  [-1.3, 1.3].forEach((x) => box(0.3, 0.45, 0.2, STONE, x * 1.25, G, 0.6, { delay: 0.22 }));

  // The swinging part: headstock, lever, bell and clapper, the rope and the ringer on it.
  const P = G + 3.4;
  const swing = new Group();
  const parts: Group[] = [];
  parts.push(box(0.8, 0.24, 0.28, WOOD, 0, -0.16, 0, { delay: 0.3 }));
  parts.push(box(0.09, 0.09, 0.62, WOOD, 0.45, -0.08, 0.3, { delay: 0.34 }));
  const profile = [
    [0, 0],
    [0.5, 0],
    [0.52, 0.03],
    [0.42, 0.14],
    [0.32, 0.38],
    [0.28, 0.6],
    [0.26, 0.76],
    [0.2, 0.84],
    [0, 0.84],
  ].map(([r, y]) => new Vector2(r, y));
  const bell = add(new LatheGeometry(profile, 24), BRONZE, 0, -0.98, 0, { delay: 0.38 });
  decorate(bell, new TorusGeometry(0.47, 0.025, 6, 28).rotateX(Math.PI / 2), 0x8a5020, [[0, 0.08, 0]]);
  decorate(bell, new TorusGeometry(0.3, 0.02, 6, 24).rotateX(Math.PI / 2), 0x8a5020, [[0, 0.5, 0]]);
  parts.push(bell, cylinder(0.02, 0.02, 0.5, 0x2a2a34, 0, -1.0, 0, { delay: 0.42 }), ball(0.09, 0x2a2a34, 0, -1.12, 0, { delay: 0.44 }));
  // The rope from the lever's end, a striped sally under his hands, the tail hanging loose.
  const R: [number, number] = [0.45, 0.58];
  parts.push(cable(kit, [[R[0], -0.06, R[1]], [R[0], -1.0, R[1]], [R[0], -2.2, R[1]], [R[0] - 0.05, -2.5, R[1] - 0.04], [R[0] - 0.16, -2.62, R[1] + 0.06]], 0.025, 0x2a6a6a, 0.46));
  const sally = cylinder(0.05, 0.05, 0.5, 0xe8e0d0, R[0], -1.2, R[1], { delay: 0.5 });
  decorate(sally, new TorusGeometry(0.052, 0.018, 6, 14).rotateX(Math.PI / 2), MAGENTA, [0.08, 0.2, 0.32, 0.44].map((y) => [0, y, 0] as Point));
  parts.push(sally);

  // Campana, built at the origin, hung on the rope by both hands.
  const H = 2.2;
  const ringer = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: H,
    build: "heavy",
    skin: SKIN,
    hair: { style: "bald", color: 0x8a8a92 },
    face: { mouth: "neutral", brows: "raised", beard: "stubble", beardColor: 0x8a8a92 },
    top: { kind: "robe", color: 0x5a3a26 },
    belt: 0xc8b48c,
    shoes: 0x2a1e18,
    arms: [
      [-0.22, 2.45, 0.12],
      [-0.18, 2.22, 0.14],
    ],
    legs: "sit",
    delay: 0.8,
  });
  // Big ears, stuffed with cotton wool.
  const [hx, hy, hz] = ringer.head;
  const RH = ringer.headRadius;
  const ears = [-1, 1].flatMap((side) => [
    add(new SphereGeometry(0.085, 10, 8).scale(0.5, 1.3, 0.9), SKIN, hx + side * RH * 0.98, hy - 0.11, hz - 0.02, { delay: 1.3 }),
    ball(0.045, 0xf4f4f4, hx + side * RH * 1.1, hy - 0.05, hz, { delay: 1.35 }),
  ]);
  // He hangs from his right fist on the sally, his legs swung out ahead of him.
  const body = new Group();
  const grip = new Vector3(...ringer.hands[0]).applyAxisAngle(new Vector3(0, 1, 0), 0.3);
  body.position.set(-grip.x, -grip.y, -grip.z);
  body.rotation.y = 0.3;
  [...ringer.parts, ...ears].forEach((part) => body.add(part));
  const hang = new Group();
  hang.position.set(R[0], -0.97, R[1]);
  hang.rotation.x = -0.35;
  hang.add(body);
  parts.forEach((part) => swing.add(part));
  swing.add(hang);
  sky.parent?.add(swing);
  swing.position.set(0, P, -0.85);

  // The lightning on the crown of the bell, and the sparks off it.
  const E: Point = [-0.3, P - 0.38, -0.71];
  const bolt = jag([-1.0, G + 4.3, -0.5], E, 6, 0.16, 3);
  const glow = zigzag(kit, bolt.map(([x, y, z]) => [x, y, z - 0.03] as Point), 0.12, CYAN, 1.6);
  const core = zigzag(kit, bolt, 0.055, 0xeefcff, 1.62);
  const sparks = [0.6, 1.5, 2.4, 3.6, 4.5, 5.4].map((a, k) =>
    box(0.03, 0.22, 0.03, k % 2 ? CYAN : 0xeefcff, E[0] + Math.cos(a) * 0.2, E[1] + Math.sin(a) * 0.2 - 0.1, E[2] + 0.1, { delay: 1.7, flat: true, noInk: true, rotation: [0, 0, a] }),
  );
  // The peal he can't hear: rings spreading round the bell.
  const peal = [0, 1, 2].map((k) => add(new TorusGeometry(0.6, 0.02, 6, 36).rotateX(Math.PI / 2), MAGENTA, 0, P - 0.8, -0.85, { delay: 1.8 + k * 0.05, flat: true, noInk: true }));

  tick((t) => {
    // The bell swings forward and back, and him with it.
    swing.rotation.x = -0.22 - Math.sin(t * 1.3) * 0.12;
    hang.rotation.x = -0.35 - Math.sin(t * 1.3 - 0.4) * 0.12;
    const on = Math.floor(t * 5) % 7 !== 4;
    [...glow, ...core].forEach((part) => (part.visible = on));
    sparks.forEach((spark, k) => (spark.visible = on && Math.floor(t * 9 + k) % 3 !== 2));
    peal.forEach((ring, k) => {
      const s = ((t * 0.6 + k / 3) % 1) * 1.6 + 0.7;
      ring.children.forEach((mesh) => mesh.scale.set(s, 1, s));
      ring.position.y = P - 0.8 + Math.sin(swing.rotation.x) * 0.2;
    });
  });

  return { width: 4.9, height: 4.6, lookY: 1.8 };
}
