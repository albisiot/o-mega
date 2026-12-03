import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, cable, colorOf, crawl, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Strobo (P389): the DJ of the open-air nights in the Fosse leaps down from her console on its
 * stage of pallets, braids flying, big purple headphones on, and fires two beams of light shaped
 * like sound waves from her open hands, strobing magenta and cyan; the turntables spin, the
 * speaker stacks thump and a string of bulbs sways overhead. The price: without music she is
 * lost, so even in mid-air her headphones stay plugged into the mixer by their coiled cable.
 */
export function strobo(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const DECK = 0x1c1b26;
  const WOOD = 0x6a5240;
  const PURPLE = 0x8a4adf;
  const LIFT = 1.1;
  const PITCH = 0.15;
  const F = octagonBase(kit, 0x1a1824);
  const G = floor(kit, F, 0.06, 0x262434, 0x1c1a28, 0.6);

  // The stage of pallets and the console: two turntables and the mixer.
  const stage = box(2.4, 0.22, 1.0, WOOD, 0, G, -1.25, { delay: 0.1 });
  decorate(stage, new BoxGeometry(2.4, 0.04, 0.012), 0x3e3028, [
    [0, 0.08, 0.505],
    [0, 0.16, 0.505],
  ]);
  const S = G + 0.22;
  box(1.5, 0.72, 0.55, DECK, 0, S, -1.25, { delay: 0.16 });
  const mixer = box(0.36, 0.06, 0.4, 0x2a2a36, 0, S + 0.72, -1.25, { delay: 0.22 });
  decorate(mixer, new CylinderGeometry(0.022, 0.022, 0.03, 8), 0xd8d2c4, [-0.1, 0, 0.1].flatMap((x) => [[x, 0.07, -0.1] as Point, [x, 0.07, 0.0] as Point]));
  decorate(mixer, new BoxGeometry(0.03, 0.012, 0.1), CYAN, [
    [-0.1, 0.065, 0.13],
    [0.1, 0.065, 0.13],
  ]);
  const platters = [-0.45, 0.45].map((x, i) => {
    box(0.5, 0.05, 0.45, 0x2a2a36, x, S + 0.72, -1.25, { delay: 0.2 + i * 0.03 });
    const platter = cylinder(0.19, 0.19, 0.035, 0x14121c, x, S + 0.77, -1.25, { delay: 0.25 + i * 0.03 }, 22);
    decorate(platter, new TorusGeometry(0.12, 0.012, 6, 22).rotateX(Math.PI / 2), MAGENTA, [[0, 0.036, 0]]);
    decorate(platter, new BoxGeometry(0.03, 0.01, 0.15), 0xd8d2c4, [[0.07, 0.04, 0]]);
    return platter;
  });

  // Speaker stacks either side, and a string of bulbs between them.
  const cones = [-1, 1].flatMap((side, i) => {
    const turn = -side * 0.45;
    const stack = box(0.55, 1.4, 0.5, 0x23222b, side * 1.55, G, -0.9, { delay: 0.3 + i * 0.04, rotation: [0, turn, 0] });
    decorate(stack, new CylinderGeometry(0.2, 0.2, 0.01, 20).rotateX(Math.PI / 2), 0x3a3848, [
      [0, 0.38, 0.252],
      [0, 1.02, 0.252],
    ]);
    decorate(stack, new CylinderGeometry(0.09, 0.09, 0.02, 16).rotateX(Math.PI / 2), 0x14121c, [
      [0, 0.38, 0.262],
      [0, 1.02, 0.262],
    ]);
    return stack.children.slice(-2);
  });
  [-1, 1].forEach((side) => cylinder(0.022, 0.022, 1.5, 0x23222b, side * 1.55, G + 1.4, -0.9, { delay: 0.36 }, 6));
  const bulbs: Point[] = Array.from({ length: 7 }, (_, k) => {
    const u = (k + 1) / 8;
    return [-1.55 + u * 3.1, G + 2.88 - Math.sin(Math.PI * u) * 0.3, -0.9 + Math.sin(Math.PI * u) * 0.15];
  });
  cable(kit, [[-1.55, G + 2.9, -0.9], ...bulbs, [1.55, G + 2.9, -0.9]], 0.01, 0x14121c, 0.4);
  const lights = bulbs.map((p, k) => ball(0.055, [YELLOW, MAGENTA, CYAN][k % 3], p[0], p[1] - 0.12, p[2], { delay: 0.45 + k * 0.02, flat: true }));

  // Strobo in mid-leap, arms flung wide.
  const facing = 0.3;
  const dj = figure(kit, {
    x: 0,
    z: 0.35,
    y: G + LIFT,
    facing,
    height: 2.35,
    skin: 0x5a3a2a,
    hair: { style: "bald", color: 0x1a1214 },
    face: { mouth: "grin", brows: "angry" },
    top: { kind: "jacket", color: 0x1c1c26, accent: PURPLE },
    bottom: { kind: "trousers", color: 0x24242e },
    shoes: 0x14121a,
    arms: [
      [-0.95, 1.65, 0.3],
      [0.95, 1.7, 0.3],
    ],
    legs: "kneel",
    delay: 0.8,
  });
  const R = dj.headRadius;
  const crown = dj.head[1] - (G + LIFT);
  const mine: Group[] = [...dj.parts];
  // Braids on top, the sides shaved; the high collar; the headphones.
  mine.push(add(new SphereGeometry(R * 1.05, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.28).scale(0.7, 1.05, 1), 0x1a1214, ...dj.at(0, crown + R * 0.68, -0.01), { delay: 1.3, rotation: [-0.2, facing, 0] }));
  [-0.09, -0.03, 0.03, 0.09, 0].forEach((dx, k) =>
    mine.push(limb(kit, dj.at(dx, crown + R * 0.9, -R * 0.3), dj.at(dx * 2.2, crown - R * 1.8 - (k % 2) * 0.12, -R * 1.5 - (k === 4 ? 0.1 : 0)), 0.035, 0.03, 0x1a1214, { delay: 1.32 + k * 0.01 })),
  );
  mine.push(cylinder(0.12, 0.13, 0.12, 0x1c1c26, ...dj.at(0, crown - R * 1.75, 0), { delay: 1.28 }));
  mine.push(add(new TorusGeometry(R * 1.12, 0.03, 6, 20, Math.PI), PURPLE, ...dj.at(0, crown, 0), { delay: 1.4, rotation: [0, facing, 0] }));
  const ear: Point[] = [-1, 1].map((side) => dj.at(side * (R * 1.08), crown - 0.08, 0));
  ear.forEach((p) => mine.push(add(new CylinderGeometry(0.085, 0.085, 0.07, 14).rotateZ(Math.PI / 2), PURPLE, ...p, { delay: 1.42, rotation: [0, facing, 0] })));

  // The beams: rings of light marching out from each palm along a bright core.
  const rings: Group[] = [];
  dj.hands.forEach((hand, i) => {
    const side = i === 0 ? -1 : 1;
    const out: Point = [Math.cos(facing) * side, 0, -Math.sin(facing) * side];
    mine.push(box(1.1, 0.03, 0.03, 0xffd0ec, hand[0] + out[0] * 0.55, hand[1] - 0.015, hand[2] + out[2] * 0.55, { delay: 1.5, flat: true, noInk: true, rotation: [0, facing, 0] }));
    for (let k = 0; k < 4; k++) {
      const ring = add(new TorusGeometry(0.1 + k * 0.07, 0.022, 6, 24).rotateY(Math.PI / 2), k % 2 ? CYAN : MAGENTA, hand[0], hand[1], hand[2], { delay: 1.55 + k * 0.04, flat: true, noInk: true, rotation: [0, facing, 0] });
      ring.userData = { hand, out, k, lift: 0.122 + k * 0.07 };
      rings.push(ring);
      mine.push(ring);
    }
  });
  // The whole of her, pitched forward in the leap; her shadow on the ground.
  const leap = new Group();
  leap.position.set(0, G + LIFT, 0.35);
  dj.parts[0].parent?.add(leap);
  mine.forEach((part) => {
    part.position.sub(leap.position);
    leap.add(part);
  });
  leap.rotation.x = PITCH;
  add(new CylinderGeometry(0.62, 0.62, 0.01, 24).scale(1, 1, 0.55), 0x0e0c14, 0, G, 0.5, { delay: 0.7, flat: true, noInk: true });

  // The price: her headphones' coiled cable, still plugged into the mixer.
  const plug = new Vector3(...ear[0]).sub(leap.position).applyAxisAngle(new Vector3(1, 0, 0), PITCH).add(leap.position);
  cable(kit, crawl([[plug.x, plug.y, plug.z], [-0.25, G + 1.95, -0.2], [-0.1, G + 1.3, -0.85], [0, S + 0.8, -1.12]], 7, 0.035, 0), 0.012, 0x14121c, 1.6);

  tick((t) => {
    leap.position.y = G + LIFT + Math.sin(t * 2.2) * 0.05;
    platters.forEach((platter) => (platter.rotation.y = t * 3.5));
    const beat = Math.abs(Math.sin(t * 6));
    cones.forEach((cone) => cone.scale.setScalar(1 + beat * 0.3));
    const strobe = Math.floor(t * 8) % 2 === 0;
    rings.forEach((ring) => {
      const { hand, out, k, lift } = ring.userData as { hand: Point; out: Point; k: number; lift: number };
      const d = 0.2 + ((k * 0.25 + t * 0.6) % 1) * 1.0;
      ring.position.set(hand[0] + out[0] * d, hand[1] - lift - (G + LIFT), hand[2] + out[2] * d - 0.35);
      colorOf(ring).setHex((k % 2 === 0) === strobe ? MAGENTA : CYAN);
    });
    lights.forEach((light, k) => (light.visible = Math.floor(t * 3) % 12 !== k + 1));
  });

  return { width: 4.9, height: 4.5, lookY: 1.6 };
}
