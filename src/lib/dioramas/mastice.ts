import { BoxGeometry, CylinderGeometry, Group, TorusGeometry, Vector3 } from "three";
import { CYAN, INK, cable, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, wallLantern } from "@/lib/diorama-props";

/**
 * Mastice (P378): at the steel door of the Fucina's lab the Lete chemist, small and severe in her
 * long amber coat, black bob and goggles pushed up on her forehead, fires two arcs of amber glue
 * from her palms: one guard is stuck on his hands and knees, another flat on his face under
 * strands of it, both in puddles that have set on the paving. She is slow, and her own back foot
 * is caught in a puddle of her glue, strings stretching as she tries to lift it.
 */
export function mastice(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const GLUE = 0xffa020;
  const COAT = 0xb8741e;
  const UNIFORM = 0x26304a;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x3a3a4c, 0x262636, 0.55);

  // The lab's wall: a steel door with a lit porthole, pipes, a lantern.
  const wall = box(3.2, 2.5, 0.3, 0x3a3348, 0, G, -1.55, { delay: 0.1, ink: 1.02 });
  decorate(wall, new BoxGeometry(0.9, 1.6, 0.02), 0x5d6680, [[0, 0.8, 0.16]]);
  decorate(wall, new BoxGeometry(0.04, 1.6, 0.02), 0x46506a, [[0, 0.8, 0.175]]);
  decorate(wall, new CylinderGeometry(0.13, 0.13, 0.02, 16).rotateX(Math.PI / 2), CYAN, [[-0.22, 1.25, 0.18], [0.22, 1.25, 0.18]]);
  [-1.2, -1.05].forEach((x, k) => cylinder(0.06, 0.06, 2.5, 0x5a6070, x, G, -1.35, { delay: 0.2 + k * 0.03 }, 10));
  const lantern = wallLantern(kit, 1.1, -1.4, G + 2.0, 0.25, CYAN);

  /** A string of glue through the points. */
  const strand = (points: Point[], radius: number, delay: number) => cable(kit, points, radius, GLUE, delay);
  /** A puddle of set glue. */
  const puddle = (x: number, z: number, r: number, delay: number) =>
    add(new CylinderGeometry(r, r, 0.03, 18).scale(1, 1, 0.75), GLUE, x, G, z, { delay, flat: true, noInk: true });

  // A guard stuck on his hands and knees, looking up at us for help.
  const kneeler = figure(kit, {
    x: -1.05,
    z: 0.85,
    y: G,
    facing: 0.1,
    height: 2.3,
    build: "broad",
    skin: 0xd8a888,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "helmet", color: UNIFORM, accent: CYAN },
    top: { kind: "uniform", color: UNIFORM, accent: CYAN },
    bottom: { kind: "trousers", color: 0x1e2436 },
    belt: INK,
    arms: [[-0.35, 0.15, 0.55], [0.35, 0.15, 0.55]],
    legs: "kneel",
    delay: 0.5,
  });
  puddle(-1.05, 1.0, 0.6, 0.45);
  const back = kneeler.at(0, 1.25, -0.1);
  [-0.4, 0.4].forEach((dx, k) => strand([kneeler.at(dx, 0.02, 0.1), [back[0] + dx * 0.4, back[1] + 0.1, back[2]], kneeler.at(dx * 0.8, 0.02, -0.5)], 0.025, 1.6 + k * 0.03));

  // A guard flat on his face, glued down where he fell.
  const prone = figure(kit, {
    x: -0.05,
    z: 1.0,
    y: G + 0.22,
    facing: Math.PI / 2,
    height: 2.1,
    skin: 0xd8a888,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "helmet", color: UNIFORM, accent: CYAN },
    top: { kind: "uniform", color: UNIFORM, accent: CYAN },
    bottom: { kind: "trousers", color: 0x1e2436 },
    arms: ["up", "up"],
    delay: 0.55,
  });
  const fallen = new Group();
  fallen.position.set(-0.05, G + 0.22, 1.0);
  prone.parts[0].parent?.add(fallen);
  prone.parts.forEach((part) => {
    part.position.sub(fallen.position);
    fallen.add(part);
  });
  fallen.rotation.z = -Math.PI / 2;
  puddle(0.95, 1.0, 0.75, 0.5);
  [0.35, 0.85, 1.35].forEach((x, k) => strand([[x, G + 0.02, 0.7], [x + 0.05, G + 0.5, 1.0], [x + 0.1, G + 0.02, 1.32]], 0.025, 1.65 + k * 0.03));

  // Mastice: small, buttoned up, arms flung out at the two of them.
  const chemist = figure(kit, {
    x: 0.0,
    z: -0.55,
    y: G,
    facing: 0.3,
    height: 2.15,
    build: "slim",
    skin: 0xe8c8a8,
    hair: { style: "bob", color: 0x14121c },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "coat", color: COAT, accent: 0x8a8a90 },
    bottom: { kind: "trousers", color: 0x3a3a44 },
    shoes: 0x23222b,
    scarf: 0x8a8a90,
    arms: [[-0.85, 1.4, 0.5], [0.85, 1.35, 0.55]],
    legs: "stride",
    delay: 0.9,
  });
  const u = 2.15 / 2.4;
  const r = chemist.headRadius;
  decorate(chemist.headPart, new BoxGeometry(0.36 * u, 0.05 * u, 0.03), INK, [[0, r * 1.06 + 0.13 * u, r * 1.02]]);
  decorate(chemist.headPart, new TorusGeometry(0.05 * u, 0.018 * u, 6, 14), 0xb08d3c, [[-0.08 * u, r * 1.06 + 0.13 * u, r * 1.05], [0.08 * u, r * 1.06 + 0.13 * u, r * 1.05]]);
  decorate(chemist.headPart, new CylinderGeometry(0.045 * u, 0.045 * u, 0.02, 12).rotateX(Math.PI / 2), GLUE, [[-0.08 * u, r * 1.06 + 0.13 * u, r * 1.05], [0.08 * u, r * 1.06 + 0.13 * u, r * 1.05]]);

  // Her back leg is her own: the foot lifted and caught, strings from the sole to a puddle.
  chemist.parts.slice(3, 6).forEach((part) => (part.visible = false));
  const [hip, knee, ankle] = ([[0.17, 1.08, 0], [0.17, 0.58, -0.12], [0.17, 0.4, -0.5]] as Point[]).map(([x, y, z]) => chemist.at(x * u, y * u, z * u));
  limb(kit, hip, knee, 0.095, 0.09, 0x3a3a44, { delay: 1.0 });
  limb(kit, knee, ankle, 0.088, 0.08, 0x3a3a44, { delay: 1.02 });
  const shoe = box(0.18, 0.1, 0.3, 0x23222b, ankle[0], ankle[1] - 0.1, ankle[2], { delay: 1.04 });
  shoe.rotation.order = "YXZ";
  shoe.rotation.set(0.5, 0.3, 0);
  puddle(ankle[0], ankle[2], 0.32, 1.2);
  [-0.07, 0, 0.07].forEach((d, k) => limb(kit, [ankle[0] + d, G, ankle[2] + d * 0.5 + 0.05], [ankle[0] + d * 0.6, ankle[1] - 0.12, ankle[2] + d * 0.3], 0.03, 0.014, GLUE, { delay: 1.4 + k * 0.03, noInk: true }));

  // The two arcs of glue from her palms.
  const [rightHand, leftHand] = chemist.hands;
  const arcs = [
    strand([rightHand, [rightHand[0] - 0.4, rightHand[1] + 0.35, rightHand[2] + 0.4], [back[0] + 0.1, back[1] + 0.4, back[2] - 0.05], [back[0], back[1] + 0.05, back[2]]], 0.045, 1.5),
    strand([leftHand, [leftHand[0] + 0.3, leftHand[1] + 0.4, leftHand[2] + 0.45], [1.15, G + 0.75, 0.95], [1.2, G + 0.35, 1.05]], 0.045, 1.55),
  ];
  void arcs;
  // Blobs of glue running down each arc, and drops falling from her palms.
  const curves = [
    [rightHand, [back[0] + 0.1, back[1] + 0.4, back[2]]],
    [leftHand, [1.15, G + 0.75, 0.95]],
  ].map(([a, b]) => [new Vector3(...a), new Vector3(...b)]);
  const blobs = curves.map(() => ball(0.07, GLUE, 0, 0, 0, { delay: 1.7, flat: true }));
  const drops = chemist.hands.map((hand) => ball(0.04, GLUE, hand[0], hand[1], hand[2], { delay: 1.7, flat: true, noInk: true }));

  const kneelRest = kneeler.parts.map((part) => part.position.x);
  tick((t) => {
    // Glue runs down the arcs and drips from her palms; the guard struggles; the lantern hums.
    blobs.forEach((blob, k) => {
      const s = (t * 0.7 + k * 0.5) % 1;
      blob.position.lerpVectors(curves[k][0], curves[k][1], s);
      blob.position.y += Math.sin(s * Math.PI) * 0.35 - 0.07;
    });
    drops.forEach((drop, k) => (drop.position.y = chemist.hands[k][1] - 0.1 - ((t * 0.9 + k * 0.4) % 1) * (chemist.hands[k][1] - 0.1 - G)));
    const tug = Math.sin(t * 0.7) > 0.4 ? Math.sin(t * 14) * 0.025 : 0;
    kneeler.parts.forEach((part, i) => (part.position.x = kneelRest[i] + tug));
    lantern.visible = Math.floor(t * 4) % 23 !== 11;
  });

  return { width: 4.9, height: 4.4, lookY: 1.4 };
}
