import { BoxGeometry, CylinderGeometry, TorusGeometry } from "three";
import { MAGENTA, YELLOW, cable, octagonBase, type Framing, type Kit } from "@/lib/diorama-kit";
import { figure, type ArmPose, type Figure } from "@/lib/diorama-figure";
import { facade, floor, puddle } from "@/lib/diorama-props";

/**
 * Sipario (P394): the sixty-year-old leader of the Guitti on a harbour street at night, silver
 * bob, dark red lips, a black velvet coat buttoned to its high collar, one gloved hand raised
 * like a director, the other dragging a huge black velvet curtain with a gold fringe across the
 * street. A guard caught behind it throws up his hands and is swallowed, magenta sparks rising;
 * a moment later he is up on a balcony across the street next to his colleague, who went the
 * same way before him. The price: no strength and no knack for machines, the stage winch she
 * gave up on lies at her feet in a tangle of rope.
 */
export function sipario(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick, motes } = kit;
  const VELVET = 0x2a1a32;
  const VELVET_DARK = 0x1c1224;
  const GUARD = 0x2a3a5a;
  const F = octagonBase(kit, 0x1a1824);
  const G = floor(kit, F, 0.06, 0x2e2c3c, 0x201e2c, 0.4);

  // The street: a palazzo front with a balcony across the back, a puddle.
  facade(kit, 0.3, -1.65, G, 0.12, { width: 3.0, height: 2.7, color: 0x3a2f4e, windows: 4, floors: 2, door: true, balcony: true });
  puddle(kit, 0.2, 1.4, G, 0.4, 0.42, MAGENTA);

  // Sipario: tall and straight, a hand up to command, the other dragging the curtain.
  const facing = 0.35;
  const lady = figure(kit, {
    x: -0.85,
    z: 0.05,
    y: G,
    facing,
    height: 2.55,
    build: "slim",
    skin: 0xe8c4ae,
    hair: { style: "bob", color: 0xdadde6 },
    face: { mouth: "smirk", brows: "raised" },
    top: { kind: "coat", color: 0x241a2c, accent: 0x2e2238 },
    bottom: { kind: "trousers", color: 0x1c1622 },
    shoes: 0x14121c,
    gloves: 0x14121c,
    scarf: 0x241a2c,
    arms: ["wave", [0.6, 1.72, 0.3]],
    legs: "stride",
    delay: 0.8,
  });
  // Dark red lips over the smirk; buttons down the coat.
  const R = lady.headRadius;
  const H = 2.55 / 2.4;
  decorate(lady.headPart, new BoxGeometry(0.1 * H, 0.03 * H, 0.02), 0x8a1a2e, [[0.01, R * 1.06 - 0.1 * H, R * 0.9 - 0.012]]);

  // The curtain: pleats of velvet hanging along a curve from her hand across the street.
  const hand = lady.hands[1];
  const S: [number, number] = [hand[0], hand[2]];
  const M: [number, number] = [0.6, 0.9];
  const E: [number, number] = [1.75, -0.45];
  const curve = (s: number): [number, number] => [
    (1 - s) ** 2 * S[0] + 2 * (1 - s) * s * M[0] + s * s * E[0],
    (1 - s) ** 2 * S[1] + 2 * (1 - s) * s * M[1] + s * s * E[1],
  ];
  // Each fold a rounded column of velvet, every other one stepped out, a gold fringe at its foot.
  const n = 15;
  const pleats = Array.from({ length: n }, (_, k) => {
    const s = (k + 0.5) / n;
    const [x, z] = curve(s);
    const [ax, az] = curve(s - 0.5 / n);
    const [bx, bz] = curve(s + 0.5 / n);
    const width = Math.hypot(bx - ax, bz - az);
    const turn = Math.atan2(-(bz - az), bx - ax);
    const normal: [number, number] = [-(bz - az) / width, (bx - ax) / width];
    const out = k % 2 ? 0.05 : -0.02;
    const height = hand[1] - G + 0.05 + s * 0.2 + Math.sin(k * 1.9) * 0.05;
    const fold = new CylinderGeometry(width * 0.62, width * 0.7, height, 10).scale(1, 1, 0.6);
    const pleat = add(fold, k % 2 ? VELVET : VELVET_DARK, x + normal[0] * out, G, z + normal[1] * out, { delay: 1.3 + k * 0.025, rotation: [0, turn, 0] });
    decorate(pleat, new CylinderGeometry(width * 0.71, width * 0.71, 0.08, 10).scale(1, 1, 0.62), YELLOW, [[0, 0.06, 0]]);
    return { pleat, x, z, normal, out };
  });
  // The leading edge, gathered, and the cord she pulls it by.
  const [ex, ez] = curve(1);
  cylinder(0.08, 0.11, hand[1] - G + 0.1, VELVET_DARK, ex, G, ez, { delay: 1.75 }, 10);
  cable(kit, [hand, [hand[0] + 0.25, hand[1] - 0.05, hand[2] + 0.2], [pleats[1].x, hand[1] - 0.08, pleats[1].z]], 0.02, YELLOW, 1.7);

  // A guard behind the curtain, hands up as it swallows him; the same guard, then, on the balcony.
  const guard = (x: number, z: number, y: number, arms: [ArmPose, ArmPose], delay: number) =>
    figure(kit, {
      x,
      z,
      y,
      facing: -0.4,
      height: 2.1,
      skin: 0xd8a888,
      face: { mouth: "open", brows: "worried" },
      headwear: { kind: "helmet", color: 0x4a5a78, accent: 0x2a3448 },
      top: { kind: "uniform", color: GUARD, accent: 0x8a93a3 },
      bottom: { kind: "trousers", color: 0x1f2a40 },
      shoes: 0x14121c,
      arms,
      delay,
    });
  const swallowed = guard(1.0, -0.55, G, ["up", "up"], 0.9);
  const reappeared = guard(0.65, -1.3, G + 1.25, ["out", "chin"], 1.0);
  guard(-0.05, -1.3, G + 1.25, ["out", "chin"], 1.05);
  motes(10, MAGENTA, 0.035, [0.6, G + 0.6, -0.8], [1.4, G + 2.4, -0.3], 1.8);

  // The stage winch she could not work, rope tangled round it.
  const winch = box(0.36, 0.28, 0.28, 0x5e4a3a, -1.65, G, 0.95, { delay: 0.5, rotation: [0, 0.5, 0] });
  decorate(winch, new CylinderGeometry(0.1, 0.1, 0.3, 12).rotateZ(Math.PI / 2), 0x8a6a3a, [[0, 0.32, 0]]);
  add(new TorusGeometry(0.09, 0.03, 6, 14), 0x3e3028, -1.45, G + 0.18, 1.08, { delay: 0.55, rotation: [0, 0.5, 0] });
  cable(kit, [[-1.6, G + 0.34, 0.95], [-1.3, G + 0.05, 1.3], [-0.95, G + 0.02, 1.05], [-1.2, G + 0.2, 0.75], [-1.0, G + 0.02, 0.6]], 0.02, 0xc9a46a, 0.6);

  const show = (who: Figure, on: boolean) => who.parts.forEach((part) => (part.visible = on));
  tick((t) => {
    // A ripple runs along the velvet; every five seconds the guard is gone and turns up above.
    pleats.forEach(({ pleat, x, z, normal, out }, k) => {
      const wave = out + Math.sin(t * 2.4 - k * 0.7) * 0.03;
      pleat.position.set(x + normal[0] * wave, G, z + normal[1] * wave);
    });
    const phase = t % 5;
    const gone = phase > 3;
    show(swallowed, !gone);
    show(reappeared, gone);
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
