import { BoxGeometry, Color, CylinderGeometry, TorusGeometry, Vector3 } from "three";
import { INK, ORANGE, YELLOW, cable, colorOf, limb, octagonBase, type Framing, type Kit } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, skyline, volcanoBackdrop } from "@/lib/diorama-props";

/**
 * Fionda (P353): the boy of the Fosse kneels on the stone cornice of a rooftop over the harbour
 * and draws his slingshot back to his cheek, aiming straight at us, the pellet in the pouch
 * glowing white-hot; every few seconds he lets fly. Round him, the proof that he never misses
 * the first one: two tin cans holed and smoking on the roof and a third still waiting on the
 * chimney. Patience is his price: the fishing rod he gave up on lies in a knot on the cornice.
 */
export function fionda(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const STONE = 0x5d6680;
  const WOOD = 0x3a2418;
  const TIN = 0xa8b0bc;
  const F = octagonBase(kit, 0x1c1b26);
  const G = floor(kit, F, 0.06, 0x3a2f3c, 0x251e28, 0.4);

  // The city below and beyond the roof's edge, and the volcano.
  volcanoBackdrop(kit, 0.5, -1.75, G + 0.35, 0.1, 1.4);
  skyline(kit, -1.55, G - 0.5, 0.15, [0x2a2f4a, 0x3a2a4a, 0x22344a], -1.55, 1.55);

  // The cornice he kneels on, with its moulding.
  const cornice = box(3.4, 0.55, 0.9, STONE, 0, G, -0.5, { delay: 0.3, ink: 1.02 });
  decorate(cornice, new BoxGeometry(3.4, 0.05, 0.02), 0x46506a, [[0, 0.18, 0.451]]);
  box(3.5, 0.08, 1.0, 0x7c86a0, 0, G + 0.55, -0.5, { delay: 0.34 });
  const T = G + 0.63;

  // The chimney with the last can, and the two he has already holed.
  const chimney = box(0.4, 0.85, 0.4, 0x5a3440, 1.4, G, 0.55, { delay: 0.4 });
  decorate(chimney, new BoxGeometry(0.41, 0.02, 0.41), 0x3a2230, [
    [0, 0.25, 0],
    [0, 0.5, 0],
  ]);
  box(0.46, 0.06, 0.46, 0x46506a, 1.4, G + 0.85, 0.55, { delay: 0.44 });
  cylinder(0.07, 0.07, 0.17, TIN, 1.4, G + 0.91, 0.55, { delay: 0.5 }, 12);
  const holes = [
    [1.0, 1.15, 0.4],
    [1.75, 1.0, -0.6],
  ].map(([x, z, turn], i) => {
    add(new CylinderGeometry(0.22, 0.22, 0.004, 16).scale(1, 1, 0.6), 0x15141c, x, G, z, { delay: 0.5, flat: true, noInk: true });
    const can = add(new CylinderGeometry(0.07, 0.07, 0.17, 12).rotateZ(Math.PI / 2), TIN, x, G, z, { delay: 0.55 + i * 0.05, rotation: [0, turn, 0] });
    return decorate(can, new CylinderGeometry(0.035, 0.035, 0.02, 8).rotateX(Math.PI / 2), ORANGE, [[0, 0.07, 0.065]]);
  });
  const smoke = [0, 1].map((i) => ball(0.06, 0x5a5868, i ? 1.75 : 1.0, G + 0.3, i ? 1.0 : 1.15, { delay: 0.7, noInk: true }));

  // The price: the fishing rod he had no patience for, its line in a knot, and his bag of pellets.
  limb(kit, [-1.55, T + 0.03, -0.2], [-0.55, T + 0.05, -0.85], 0.02, 0.012, 0x6a4a30, { delay: 0.6 });
  [0, 1, 2].forEach((k) => add(new TorusGeometry(0.1 + k * 0.02, 0.008, 4, 14), 0xd8dce4, -1.25 + k * 0.05, T, -0.35 + k * 0.04, { delay: 0.65, noInk: true, rotation: [k * 0.9, k, 0.6] }));
  cable(kit, [[-0.55, T + 0.05, -0.85], [-0.75, T + 0.02, -0.6], [-1.1, T, -0.4]], 0.006, 0xd8dce4, 0.68);
  const bag = ball(0.13, 0x6a5a40, 0.8, T, -0.3, { delay: 0.7 });
  decorate(bag, new BoxGeometry(0.04, 0.04, 0.04), ORANGE, [
    [-0.04, 0.24, 0.02],
    [0.04, 0.25, -0.02],
  ]);

  // Fionda, kneeling on the cornice, slingshot drawn.
  const u = 2.2 / 2.4;
  const boy = figure(kit, {
    x: 0,
    z: -0.45,
    y: T,
    facing: 0.35,
    height: 2.2,
    build: "slim",
    skin: 0xb07a52,
    hair: { style: "short", color: 0x2a1e18 },
    face: { mouth: "grin", brows: "angry" },
    top: { kind: "hoodie", color: 0xd0602a, accent: 0xb04e22 },
    bottom: { kind: "trousers", color: 0x4a4a32 },
    shoes: 0x2a2a30,
    arms: [
      [-0.34, 1.58, 0.06],
      [0.12, 1.42, 0.72],
    ],
    legs: "kneel",
    delay: 0.8,
  });
  // A chipped front tooth, a zip up the hoodie, cargo pockets.
  const RH = 0.22 * u;
  decorate(boy.headPart, new BoxGeometry(0.02 * u, 0.025 * u, 0.02), INK, [[0.015 * u, RH * 1.06 - 0.1 * u, RH * 0.9 - 0.005]]);
  decorate(boy.parts[7], new BoxGeometry(0.015, 0.45, 0.01), 0x8a3a18, [[0, 0.3, 0.2]]);
  [-1, 1].forEach((side) => box(0.1, 0.14, 0.08, 0x3a3a26, ...boy.at(side * 0.22, 0.65, side < 0 ? -0.15 : 0.3), { delay: 1.3, rotation: [0, 0.35, 0] }));

  // The slingshot: a dark wooden fork, two bands, the pouch at his cheek.
  const grip = boy.at(0.12, 1.42, 0.74);
  limb(kit, boy.at(0.12, 1.2, 0.76), grip, 0.045, 0.045, WOOD, { delay: 1.4 });
  const tips = [-1, 1].map((s) => boy.at(0.12 + s * 0.13, 1.72, 0.76));
  tips.forEach((tip) => limb(kit, grip, tip, 0.04, 0.034, WOOD, { delay: 1.42 }));
  const pouch = boy.at(-0.28, 1.56, 0.14);
  tips.forEach((tip, i) => cable(kit, [tip, [(tip[0] + pouch[0]) / 2, (tip[1] + pouch[1]) / 2 - 0.02, (tip[2] + pouch[2]) / 2], pouch], 0.012, 0xb04e22, 1.45 + i * 0.02));
  box(0.08, 0.06, 0.05, 0x3a2a20, ...pouch, { delay: 1.5 });
  const heat = ball(0.065, ORANGE, pouch[0], pouch[1] + 0.0, pouch[2] + 0.03, { delay: 1.55, flat: true, noInk: true });
  const pellet = ball(0.04, YELLOW, pouch[0], pouch[1] + 0.025, pouch[2] + 0.05, { delay: 1.6, flat: true, noInk: true });
  motes(6, ORANGE, 0.02, [pouch[0] - 0.1, pouch[1], pouch[2] - 0.05], [pouch[0] + 0.1, pouch[1] + 0.5, pouch[2] + 0.1], 1.7);

  // Where the shot goes: from the pouch through the fork and on towards us.
  const from = new Vector3(pouch[0], pouch[1] + 0.025, pouch[2] + 0.05);
  const aim = new Vector3(...grip).add(new Vector3(0, 0.25, 0)).sub(from);
  const rest = from.clone();
  const hot = new Color(YELLOW);
  const white = new Color(0xffffff);
  tick((t) => {
    const p = t % 4;
    const flight = p > 3.4 ? (p - 3.4) / 0.6 : 0;
    pellet.position.copy(rest).addScaledVector(aim, flight * 4);
    pellet.visible = flight < 0.9;
    heat.visible = flight === 0;
    colorOf(pellet).lerpColors(hot, white, (Math.sin(t * 9) + 1) / 2);
    holes.forEach((glow, i) => glow.color.setHex(Math.sin(t * 3 + i * 2) > 0 ? ORANGE : YELLOW));
    smoke.forEach((puff, i) => {
      const k = (t * 0.4 + i * 0.5) % 1;
      puff.position.y = G + 0.15 + k * 0.6;
    });
  });

  return { width: 4.9, height: 4.2, lookY: 1.5 };
}
