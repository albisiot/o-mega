import { BoxGeometry, CylinderGeometry, Group, TorusGeometry } from "three";
import { CYAN, MAGENTA, archMouth, archedWall, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Lavagna (P400): in the cloister of the old charterhouse where her Convitto teaches the newly
 * marked, the little retired schoolmistress, white bun and round spectacles, long grey wool coat
 * over a high-necked blouse, writes a glowing sign in the air with a stick of chalk, and a cage
 * of white chalk lines has snapped shut round the brute charging at her: he strains at the bars,
 * mouth open, and the cage turns slowly, sparks flicking along its lines. The price: no strength
 * and no speed, her books travel in a tartan shopping trolley she pulls along behind her.
 */
export function lavagna(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick } = kit;
  const STONE = 0x5d6680;
  const CHALK = 0xf4f8ff;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x343848, 0x262a38, 0.5);

  // The cloister: three arches along the back, the garden dark behind them.
  [-0.95, 0, 0.95].forEach((x, k) => {
    add(archMouth(0.34, 1.05), 0x1a2a2a, x, G, -1.62, { delay: 0.08 + k * 0.03, flat: true, noInk: true });
    const arch = add(archedWall(0.95, 2.25, 0.22, { x: 0, half: 0.34, spring: 1.05 }), STONE, x, G, -1.5, { delay: 0.1 + k * 0.04, ink: 1.02 });
    decorate(arch, new BoxGeometry(0.95, 0.08, 0.24), 0x6f7a96, [[0, 2.2, 0]]);
  });

  // The brute, charging, caught mid-stride.
  const bx = 0.9;
  const bz = -0.15;
  const RC = 1.22;
  const brute = figure(kit, {
    x: bx,
    z: bz,
    y: G,
    facing: -0.55,
    height: 2.35,
    build: "heavy",
    skin: 0xc0705a,
    hair: { style: "wild", color: 0x2a1a1e },
    face: { mouth: "open", brows: "angry", beard: "full", beardColor: 0x2a1a1e },
    top: { kind: "tank", color: 0x7a2a3a },
    bottom: { kind: "trousers", color: 0x2e2a36 },
    shoes: 0x23222b,
    arms: [
      [-0.45, 1.6, 0.6],
      [0.5, 1.45, 0.65],
    ],
    legs: "stride",
    delay: 0.6,
  });
  // The cage of chalk lines round him: meridians and parallels.
  const cage = new Group();
  const C: Point = [bx, G + RC + 0.05, bz + 0.05];
  const bars = [0, 1, 2, 3].map((k) =>
    add(new TorusGeometry(RC, 0.025, 4, 40), CHALK, 0, -RC, 0, { delay: 1.6 + k * 0.05, flat: true, noInk: true, rotation: [0, (k * Math.PI) / 4, 0] }),
  );
  const rings = [-0.8, 0, 0.8].map((dy, k) =>
    add(new TorusGeometry(Math.sqrt(RC * RC - dy * dy), 0.025, 4, 40).rotateX(Math.PI / 2), CHALK, 0, dy, 0, { delay: 1.8 + k * 0.05, flat: true, noInk: true }),
  );
  const sparks = [0, 1, 2, 3, 4].map((k) => add(new BoxGeometry(0.09, 0.09, 0.09), k % 2 ? CYAN : CHALK, 0, 0, 0, { delay: 2.0, flat: true, noInk: true, rotation: [0.6, 0.6, 0] }));
  bars[0].parent?.add(cage);
  [...bars, ...rings, ...sparks].forEach((part) => cage.add(part));
  cage.position.set(...C);
  // Chalk scuffs on the paving where his feet skidded.
  [0.2, -0.2].forEach((dx, k) => box(0.06, 0.004, 0.5, 0xb8bcc8, bx + dx + 0.2, G + 0.002, bz + 0.1, { delay: 1.5 + k * 0.02, flat: true, noInk: true, rotation: [0, -0.55, 0] }));

  // Lavagna, small and straight, the chalk raised, the trolley's handle in her other hand.
  const facing = 0.55;
  const teacher = figure(kit, {
    x: -1.0,
    z: 0.55,
    y: G,
    facing,
    height: 1.95,
    build: "slim",
    skin: 0xe8c4ac,
    hair: { style: "bun", color: 0xeeece6 },
    face: { mouth: "neutral", brows: "raised", glasses: "round", glassesColor: 0xb0b4c0, marks: 0xc8967a },
    top: { kind: "coat", color: 0x6a6e7a, accent: 0xe8e4dc },
    bottom: { kind: "trousers", color: 0x4a4e5a },
    shoes: 0x2a2226,
    scarf: 0xe8e4dc,
    arms: [
      [-0.3, 1.85, 0.5],
      [0.45, 0.82, -0.12],
    ],
    delay: 0.9,
  });
  // The chalk, glowing, and the sign it writes in the air.
  const [chalkHand, trolleyHand] = teacher.hands;
  cylinder(0.022, 0.022, 0.14, CHALK, chalkHand[0], chalkHand[1], chalkHand[2] + 0.02, { delay: 1.4, flat: true, rotation: [0.5, 0, 0.3] });
  const sign = new Group();
  const glyph = [
    add(new TorusGeometry(0.24, 0.026, 4, 30), CHALK, 0, -0.24, 0, { delay: 1.5, flat: true, noInk: true }),
    ...[0, 2.09, 4.19].map((a, k) => add(new BoxGeometry(0.025, 0.34, 0.01), CHALK, Math.sin(a) * 0.1, -Math.cos(a) * 0.1 - 0.17, 0, { delay: 1.52 + k * 0.02, flat: true, noInk: true, rotation: [0, 0, a + Math.PI / 2] })),
    ...[0.6, 2.7, 4.8].map((a, k) => add(new BoxGeometry(0.05, 0.05, 0.01), MAGENTA, Math.cos(a) * 0.3, Math.sin(a) * 0.3 - 0.025, 0, { delay: 1.58 + k * 0.02, flat: true, noInk: true })),
  ];
  glyph[0].parent?.add(sign);
  glyph.forEach((part) => sign.add(part));
  sign.position.set(-0.3, G + 2.05, 0.55);
  sign.rotation.y = 0.35;
  // The thread of light from the sign to the cage.
  const thread = add(new TorusGeometry(0.75, 0.018, 4, 30, 1.7), CHALK, 0.15, G + 1.6, 0.35, { delay: 1.7, flat: true, noInk: true, rotation: [0, 0.35, 0.75] });

  // The price: her tartan shopping trolley with the class's exercise books.
  const tx = trolleyHand[0] + 0.12;
  const tz = trolleyHand[2] - 0.32;
  limb(kit, [tx, G + 0.18, tz], [trolleyHand[0], trolleyHand[1] - 0.04, trolleyHand[2]], 0.018, 0.018, 0x2a2a34, { delay: 1.1 });
  const bag = box(0.34, 0.55, 0.26, 0x8a2a40, tx, G + 0.14, tz, { delay: 1.15, rotation: [0, facing, 0] });
  decorate(bag, new BoxGeometry(0.35, 0.035, 0.27), 0x2a5a6a, [0.12, 0.27, 0.42].map((y) => [0, y, 0] as Point));
  decorate(bag, new BoxGeometry(0.035, 0.56, 0.27), 0xd6a645, [[-0.08, 0.275, 0], [0.08, 0.275, 0]]);
  decorate(bag, new BoxGeometry(0.28, 0.1, 0.2), 0xe8e4dc, [[0, 0.58, 0]]);
  add(new CylinderGeometry(0.09, 0.09, 0.05, 12).rotateZ(Math.PI / 2), 0x23222b, tx, G, tz, { delay: 1.12, rotation: [0, facing, 0] });

  const rest = brute.parts.map((part) => part.position.clone());
  tick((t) => {
    // The cage turns slowly, sparks run round it; he strains against it; the sign pulses.
    cage.rotation.y = t * 0.35;
    sparks.forEach((spark, k) => {
      const a = t * 1.6 + k * 1.26 + 0.7;
      const y = Math.sin(a * 0.7 + k) * 0.9;
      const r = Math.sqrt(Math.max(0, RC * RC - y * y));
      spark.position.set(Math.cos(a) * r, y - 0.045, Math.sin(a) * r);
      spark.visible = t === 0 || Math.floor(t * 6 + k) % 4 !== 0;
    });
    const strain = Math.max(0, Math.sin(t * 1.3)) * 0.06;
    brute.parts.forEach((part, i) => part.position.set(rest[i].x - strain * 0.6 + Math.sin(t * 30) * strain * 0.2, rest[i].y, rest[i].z + strain * 0.6));
    const pulse = 1 + Math.sin(t * 3) * 0.08;
    sign.scale.setScalar(pulse);
    thread.visible = t === 0 || Math.floor(t * 4) % 6 !== 0;
  });

  return { width: 4.9, height: 4.3, lookY: 1.45 };
}
