import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Shape, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, archedWall, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";

/**
 * Copione (P381): seen from the stage, with the empty house behind, the Guitti's old prompter
 * bursts out of his hooded box at the footlights in a storm of script pages, wispy white hair
 * flying, half-moon glasses on his long nose, one hand thrust out and his eyes on the glowing page
 * in the other: he knows the next line before it is said. Shy as he is, he never sets foot on
 * the boards: the spotlight on the stage beside him stays empty.
 */
export function copione(kit: Kit): Framing {
  const { add, box, decorate, tick } = kit;
  const BOARDS = 0x5e4a3a;
  const VELVET = 0xa01e4a;
  const GOLD = 0xb08d3c;
  const GREEN = 0x1f4a3a;
  const F = octagonBase(kit, 0x1f1d28);

  // The house behind the stage: two rows of velvet seats and the tier of boxes.
  [-1.3, -1.75].forEach((z, row) =>
    [-1.0, -0.5, 0, 0.5, 1.0].forEach((x, k) => {
      if (row && Math.abs(x) > 0.8) return;
      const seat = box(0.4, 0.42, 0.32, VELVET, x, F, z, { delay: 0.1 + row * 0.05 + k * 0.02 });
      decorate(seat, new BoxGeometry(0.42, 0.06, 0.34), 0x6a1430, [[0, 0.24, 0]]);
    }),
  );
  const tier = add(archedWall(2.6, 1.7, 0.2, { x: 0, half: 0.32, spring: 0.9 }), 0x4a1a3a, 0, F, -2.05, { delay: 0.15 });
  decorate(tier, new BoxGeometry(2.6, 0.06, 0.04), GOLD, [[0, 0.75, 0.11], [0, 1.4, 0.11]]);
  decorate(tier, new BoxGeometry(0.4, 0.4, 0.02), 0x14121c, [[-0.85, 1.1, 0.11], [0.85, 1.1, 0.11]]);

  // The stage: boards over the front of the base, footlights along its edge, the curtains' fall.
  const S = F + 0.45;
  const outline: [number, number][] = [[-2.3, -0.9], [-2.3, 0.97], [-0.97, 2.3], [0.97, 2.3], [2.3, 0.97], [2.3, -0.9]];
  const plan = new Shape();
  plan.moveTo(outline[0][0], -outline[0][1]);
  outline.slice(1).forEach(([x, z]) => plan.lineTo(x, -z));
  plan.closePath();
  const stage = add(new ExtrudeGeometry(plan, { depth: 0.45, bevelEnabled: false }).rotateX(-Math.PI / 2), BOARDS, 0, F, 0, { delay: 0.05, ink: 1.01 });
  [-0.4, 0.1, 0.6, 1.1, 1.6, 2.1].forEach((z) => decorate(stage, new BoxGeometry(2 * Math.min(2.3, 3.27 - z) - 0.1, 0.004, 0.015), 0x3e3028, [[0, 0.452, z]]));
  const lamps = [-1.6, -1.1, 1.1, 1.6].map((x, k) => add(new SphereGeometry(0.07, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), YELLOW, x, S, -0.82, { delay: 0.3 + k * 0.03, flat: true }));
  [-1, 1].forEach((side) => {
    const drape = add(new CylinderGeometry(0.28, 0.42, 2.6, 12).scale(1, 1, 0.55), VELVET, side * 1.75, S, -0.7, { delay: 0.2 });
    decorate(drape, new BoxGeometry(0.03, 2.4, 0.02), 0x6a1430, [[0.14, 1.25, 0.19], [-0.14, 1.25, 0.19], [0, 1.25, 0.2]]);
    add(new TorusGeometry(0.36, 0.045, 6, 18).rotateX(Math.PI / 2).scale(1, 1, 0.58), GOLD, side * 1.75, S + 1.05, -0.7, { delay: 0.25 });
  });

  // The empty spotlight on the boards beside him.
  add(new CylinderGeometry(0.5, 0.5, 0.01, 28), CYAN, 1.0, S, 1.05, { delay: 0.5, flat: true, noInk: true });
  add(new TorusGeometry(0.5, 0.025, 6, 32).rotateX(Math.PI / 2), 0xcfeef7, 1.0, S + 0.005, 1.05, { delay: 0.52, flat: true, noInk: true });

  // The prompter's box: a hooded shell at the edge of the stage, open towards the boards.
  add(new SphereGeometry(0.75, 18, 10, Math.PI, Math.PI, 0, Math.PI / 2).scale(1, 1.2, 1), 0x4a3a32, 0, S, -0.62, { delay: 0.35 });
  add(new TorusGeometry(0.75, 0.04, 6, 20, Math.PI).scale(1, 1.2, 1), GOLD, 0, S, -0.62, { delay: 0.4 });
  box(1.3, 0.01, 0.6, 0x0c0a10, 0, S, -0.4, { delay: 0.38, flat: true, noInk: true });
  [
    [0, 0.0, 1.3, 0.08],
    [-0.62, -0.3, 0.08, 0.6],
    [0.62, -0.3, 0.08, 0.6],
  ].forEach(([x, dz, w, d], k) => {
    const lip = box(w, 0.28, d, 0x3e3028, x, S, -0.1 + dz, { delay: 0.4 + k * 0.02 });
    decorate(lip, new BoxGeometry(w + 0.01, 0.04, d + 0.01), GOLD, [[0, 0.26, 0]]);
  });

  // Copione, rising from the hole, leaning out over the boards.
  const u = 2.3 / 2.4;
  const FACING = 0.25;
  const old = figure(kit, {
    x: 0,
    z: -0.42,
    y: S - 0.8 * u,
    facing: FACING,
    height: 2.3,
    build: "slim",
    skin: 0xe0b8a0,
    hair: { style: "wild", color: 0xe8e8f0 },
    face: { mouth: "smirk", brows: "raised", glasses: "round", glassesColor: GOLD },
    top: { kind: "vest", color: GREEN, accent: 0x2f6a50, sleeves: "long" },
    bottom: { kind: "trousers", color: 0x2a2a34 },
    arms: [[-0.3, 1.65, 0.8], [0.12, 1.75, 0.5]],
    delay: 0.8,
  });
  old.parts.slice(0, 7).forEach((part) => (part.visible = false));
  const r = old.headRadius;
  decorate(old.headPart, new ConeGeometry(0.04, 0.16, 6).rotateX(Math.PI / 2), 0xc8987c, [[0, r * 1.0, r * 0.95]]);
  // Sleeve garters round his upper arms, and the glowing page in his left hand.
  const garters = old.elbows.map((elbow, i) => {
    const shoulder = old.at((i ? 1 : -1) * 0.34 * u, 1.72 * u, 0);
    const at: Point = [(shoulder[0] + elbow[0]) / 2, (shoulder[1] + elbow[1]) / 2 - 0.04, (shoulder[2] + elbow[2]) / 2];
    return add(new TorusGeometry(0.095, 0.022, 6, 14).rotateX(Math.PI / 2), MAGENTA, ...at, { delay: 1.3 });
  });
  const hand = old.hands[1];
  const page = box(0.26, 0.34, 0.01, YELLOW, hand[0], hand[1] - 0.05, hand[2] + 0.06, { delay: 1.35, flat: true, rotation: [-0.5, FACING, 0] });
  decorate(page, new BoxGeometry(0.18, 0.012, 0.012), GOLD, [0.08, 0.13, 0.18, 0.23, 0.28].map((y) => [0, y, 0.008] as Point));
  const lean = new Group();
  const waist = old.at(0, 1.1 * u, 0);
  lean.position.set(...waist);
  page.parent?.add(lean);
  [...old.parts, ...garters, page].forEach((part) => {
    part.position.sub(lean.position);
    lean.add(part);
  });
  lean.quaternion.setFromAxisAngle(new Vector3(Math.cos(FACING), 0, -Math.sin(FACING)), 0.3);

  // The storm of pages round him.
  const pages = Array.from({ length: 11 }, (_, k) => {
    const sheet = box(0.24, 0.32, 0.008, 0xf2efe8, 0, 0, 0, { delay: 1.4 + k * 0.03 });
    decorate(sheet, new BoxGeometry(0.17, 0.01, 0.01), 0x8a93a3, [0.08, 0.14, 0.2, 0.26].map((y) => [0, y, 0.006] as Point));
    return { sheet, radius: 0.75 + (k % 4) * 0.22, height: S + 0.4 + ((k * 7) % 5) * 0.35, phase: k * 0.57, speed: 0.5 + (k % 3) * 0.15 };
  });
  const centre = new Vector3(0, 0, -0.3);
  tick((t) => {
    // The pages whirl round him, the footlights flicker, the page he reads throbs.
    pages.forEach(({ sheet, radius, height, phase, speed }, k) => {
      const a = phase + t * speed;
      sheet.position.set(centre.x + Math.cos(a) * radius, height + Math.sin(t * 1.3 + k) * 0.1, centre.z + Math.sin(a) * radius * 0.8);
      sheet.rotation.set(0.6 * Math.sin(t + k), -a, 0.8 * Math.cos(t * 0.7 + k));
    });
    lamps.forEach((lampPart, k) => (lampPart.visible = Math.floor(t * 6 + k * 5) % 19 !== 0));
    page.children[0].scale.setScalar(1 + 0.04 * Math.sin(t * 5));
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
