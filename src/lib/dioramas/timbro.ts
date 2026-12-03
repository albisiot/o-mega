import { BoxGeometry, Color, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, aim, colorOf, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Timbro (P367): at the Agenzia's front desk the pudgy clerk in his beige suit, round glasses and
 * leather sleeve guards has scrambled up onto the marble counter, one knee on it and one shoe
 * kicking the air, and slams his big rubber stamp on the back of a fleeing thief: a golden seal
 * blazes there and two gold rings lock the man mid-stride, sack of loot and all. The price: he
 * can't run and you hear him coming, so the desk bell he knocked over is still ringing, forms are
 * flying and the sweat drips off him.
 */
export function timbro(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const BEIGE = 0xc8b48c;
  const WOOD = 0x3a2a3a;
  const PAPER = 0xf0ece0;
  const F = octagonBase(kit, 0x1d1b28);
  const G = floor(kit, F, 0.06, 0x2e3442, 0x222834, 0.6);

  // The back wall of pigeonholes, the counter with its marble top, the grille with a gap.
  const wall = box(2.8, 2.6, 0.12, 0x2a3a4e, 0, G, -1.75, { delay: 0.1, ink: 1.02 });
  const slots: Point[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) slots.push([-1.2 + c * 0.3, 1.35 + r * 0.28, 0.065]);
  decorate(wall, new BoxGeometry(0.24, 0.2, 0.01), 0x141a26, slots);
  decorate(wall, new BoxGeometry(0.2, 0.05, 0.012), PAPER, slots.filter((_, k) => (k * 7) % 5 < 3).map(([x, y, z]) => [x, y - 0.06, z + 0.002] as Point));
  const counter = box(3.0, 1.0, 0.7, WOOD, 0, G, -0.45, { delay: 0.15 });
  decorate(counter, new BoxGeometry(0.6, 0.6, 0.01), 0x2a1e2a, [-1.05, -0.35, 0.35, 1.05].map((x) => [x, 0.48, 0.355] as Point));
  decorate(counter, new BoxGeometry(3.0, 0.03, 0.012), MAGENTA, [[0, 0.88, 0.356]]);
  decorate(counter, new BoxGeometry(3.0, 0.03, 0.012), CYAN, [[0, 0.1, 0.356]]);
  box(3.1, 0.06, 0.78, 0x8a93a3, 0, G + 1.0, -0.45, { delay: 0.2 });
  const T = G + 1.06;
  [
    [-1.45, 0.0],
    [0.95, 1.45],
  ].forEach(([from, to], i) => {
    for (let x = from; x <= to + 0.01; x += 0.15) box(0.02, 0.85, 0.02, 0x9fb4c8, x, T, -0.76, { delay: 0.25 + i * 0.05, noInk: true });
    box(to - from + 0.06, 0.05, 0.05, 0x5a6070, (from + to) / 2, T + 0.85, -0.76, { delay: 0.3 + i * 0.05 });
  });

  // The desk bell he knocked over, still ringing.
  const BX = 1.15;
  cylinder(0.1, 0.11, 0.04, 0x2a2a34, BX, T, -0.3, { delay: 0.35 });
  add(new SphereGeometry(0.09, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xc8ccd4, BX + 0.12, T, -0.28, { delay: 0.38, rotation: [0, 0, -1.4] });
  const rings = [0, 1, 2].map((k) => add(new TorusGeometry(0.16, 0.015, 6, 24).rotateX(Math.PI / 2), CYAN, BX + 0.08, T + 0.08, -0.28, { delay: 0.6 + k * 0.05, flat: true, noInk: true }));

  // Timbro, built at the origin, then knelt on the counter and leaning out over it.
  const H = 2.25;
  const clerk = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: H,
    build: "heavy",
    skin: 0xe0a888,
    hair: { style: "bald", color: 0x9a9aa2 },
    face: { mouth: "frown", brows: "angry", glasses: "round", glassesColor: 0x3a2a22, beard: "moustache", beardColor: 0x9a9aa2 },
    top: { kind: "suit", color: BEIGE, accent: 0xe8e0d0, tie: 0x6a4428 },
    bottom: { kind: "trousers", color: BEIGE },
    shoes: 0x4a3020,
    arms: [
      [-0.85, 0.65, 0.35],
      [0.4, 0.95, 0.3],
    ],
    legs: "kneel",
    delay: 0.8,
  });
  const extras: Group[] = [];
  [-1, 1].forEach((side) => {
    const p = clerk.at(side * clerk.headRadius * 0.85, clerk.head[1] - 0.02, -0.05);
    extras.push(ball(0.075, 0x9a9aa2, p[0], p[1] - 0.075, p[2], { delay: 1.25 }));
  });
  // Leather sleeve guards on both forearms.
  clerk.elbows.forEach((elbow, i) => {
    const hand = clerk.hands[i];
    const at = (k: number): Point => [elbow[0] + (hand[0] - elbow[0]) * k, elbow[1] + (hand[1] - elbow[1]) * k, elbow[2] + (hand[2] - elbow[2]) * k];
    extras.push(limb(kit, at(0.15), at(0.8), 0.13, 0.12, 0x4a2a1a, { delay: 1.3 }));
  });
  // Sweat flying off his head.
  const drops = [-1, 1].map((side) => ball(0.035, CYAN, side * 0.3, clerk.head[1] + 0.05, 0.05, { delay: 1.4, flat: true }));
  /** Moves parts built round the origin into a group placed, tilted, turned and rolled as one. */
  const rig = (parts: Group[], at: Vector3, tilt: number, facing: number, roll: number) => {
    const group = new Group();
    wall.parent?.add(group);
    group.position.copy(at);
    group.rotation.order = "YXZ";
    group.rotation.set(tilt, facing, roll);
    parts.forEach((part) => group.add(part));
    return group;
  };
  const group = rig([...clerk.parts, ...extras, ...drops], new Vector3(0.55, T, -0.3), 0.25, 0.15, 0.2);
  const hand = new Vector3(...clerk.hands[0]).applyEuler(group.rotation).add(group.position);

  // The thief runs off to the left, bent forward and frozen, his back turned up to the stamp.
  const g = -1.45;
  const tau = 0.55;
  const ahead = new Vector3(Math.sin(g), 0, Math.cos(g));
  const n = ahead.clone().multiplyScalar(-Math.cos(tau)).add(new Vector3(0, Math.sin(tau), 0));
  const TH = 2.25;
  const [by, bz] = [1.4 * (TH / 2.4), -0.25 * (TH / 2.4)];
  const back = { up: by * Math.cos(tau) - bz * Math.sin(tau), on: by * Math.sin(tau) + bz * Math.cos(tau) };
  const O = hand.clone().addScaledVector(n, -0.42).addScaledVector(ahead, -back.on);
  O.y = G;
  const S = O.clone().addScaledVector(ahead, back.on).add(new Vector3(0, back.up, 0)).addScaledVector(n, 0.02);
  const thief = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: TH,
    build: "normal",
    skin: 0xd8a080,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "beanie", color: 0x1a1a22, accent: 0x2a2a34 },
    top: { kind: "hoodie", color: 0x22283a, accent: 0x2e3650 },
    bottom: { kind: "trousers", color: 0x1e2230 },
    shoes: 0x16141a,
    arms: [[-0.3, 1.75, 0.55], "back"],
    legs: "stride",
    delay: 1.0,
  });
  const sackAt = thief.hands[1];
  const sack = add(new SphereGeometry(0.2, 12, 10).scale(1, 1.15, 1), 0x8a7a5a, sackAt[0], sackAt[1] - 0.42, sackAt[2], { delay: 1.5 });
  // Two gold rings lock him where he stands.
  const locks = [0.4, -0.5].map((tilt, k) =>
    add(new TorusGeometry(0.5 - k * 0.06, 0.022, 6, 36).rotateX(Math.PI / 2), YELLOW, 0, 1.25 - k * 0.4, 0, { delay: 1.7 + k * 0.05, flat: true, noInk: true, rotation: [tilt, 0, 0.3] }),
  );
  const frozen = rig([...thief.parts, sack, ...locks], O, tau, g, 0);

  // The stamp, from his hand to the thief's back, and the seal blazing there.
  const d = S.clone().sub(hand);
  const length = d.length();
  d.normalize();
  const { rotation } = aim([hand.x, hand.y, hand.z], [S.x, S.y, S.z]);
  ball(0.075, 0x6b4428, hand.x, hand.y - 0.075, hand.z, { delay: 1.45 });
  const stampAt = (k: number): Point => [hand.x + d.x * k, hand.y + d.y * k, hand.z + d.z * k];
  cylinder(0.035, 0.035, Math.max(0.05, length - 0.12), 0x6b4428, ...stampAt(0.02), { delay: 1.47, rotation });
  box(0.26, 0.1, 0.2, 0x6b4428, ...stampAt(length - 0.13), { delay: 1.5, rotation });
  const face = box(0.28, 0.025, 0.22, YELLOW, ...stampAt(length - 0.03), { delay: 1.52, flat: true, rotation });
  const seal = add(new CylinderGeometry(0.34, 0.34, 0.02, 24), YELLOW, S.x, S.y, S.z, { delay: 1.6, flat: true, rotation: aim([0, 0, 0], [n.x, n.y, n.z]).rotation });
  decorate(seal, new TorusGeometry(0.25, 0.016, 6, 24).rotateX(Math.PI / 2), 0xb08010, [[0, 0.022, 0]]);
  decorate(seal, new TorusGeometry(0.14, 0.016, 6, 18).rotateX(Math.PI / 2), 0xb08010, [[0, 0.022, 0]]);
  const e1 = new Vector3().crossVectors(n, new Vector3(0, 0, 1)).normalize();
  const e2 = new Vector3().crossVectors(n, e1).normalize();
  const rays = Array.from({ length: 8 }, (_, k) => {
    const r = e1.clone().multiplyScalar(Math.cos((k * Math.PI) / 4)).addScaledVector(e2, Math.sin((k * Math.PI) / 4));
    const reach = k % 2 ? 0.22 : 0.4;
    const from: Point = [S.x + r.x * 0.4, S.y + r.y * 0.4, S.z + r.z * 0.4];
    return limb(kit, from, [from[0] + r.x * reach, from[1] + r.y * reach, from[2] + r.z * reach], 0.016, 0.006, YELLOW, { delay: 1.65, flat: true, noInk: true });
  });
  const still = frozen.position.clone();

  // Forms blown off the counter.
  const forms = [
    [0.9, T + 0.6, 0.1],
    [-0.6, T + 0.9, -0.3],
    [1.3, T + 1.2, -0.1],
    [-1.1, T + 0.3, 0.1],
  ].map(([x, y, z], k) => box(0.2, 0.005, 0.26, PAPER, x, y, z, { delay: 1.8 + k * 0.03, rotation: [0.6, k, 0.3] }));
  const formRest = forms.map((part) => part.position.clone());
  const dropRest = drops.map((part) => part.position.clone());

  const gold = new Color(YELLOW);
  const white = new Color(0xfff8d8);
  tick((t) => {
    colorOf(seal).lerpColors(gold, white, (Math.sin(t * 5) + 1) / 2);
    colorOf(face).copy(colorOf(seal));
    rays.forEach((ray, k) => (ray.visible = Math.floor(t * 5 + k) % 6 !== 5));
    locks.forEach((lock, k) => (lock.rotation.y = t * (k ? -0.8 : 0.6)));
    // Frozen, but trembling.
    frozen.position.x = still.x + Math.sin(t * 37) * 0.004;
    rings.forEach((ring, k) => {
      const s = ((t * 0.9 + k / 3) % 1) * 2.2 + 0.3;
      ring.children.forEach((mesh) => mesh.scale.set(s, s, s));
    });
    forms.forEach((form, k) => {
      form.position.set(formRest[k].x + Math.sin(t * 0.9 + k) * 0.12, formRest[k].y + Math.sin(t * 1.3 + k * 2) * 0.1, formRest[k].z);
      form.rotation.set(0.6 + Math.sin(t * 2 + k) * 0.5, k + t * 0.6, 0.3);
    });
    drops.forEach((drop, k) => drop.position.set(dropRest[k].x * (1 + ((t * 1.2 + k * 0.5) % 1) * 0.6), dropRest[k].y - ((t * 1.2 + k * 0.5) % 1) * 0.3, dropRest[k].z));
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
