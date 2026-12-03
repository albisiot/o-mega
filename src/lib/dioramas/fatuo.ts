import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Shape } from "three";
import { CYAN, ORANGE, YELLOW, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Fatuo (P369): in the old necropolis below the Fosse, among a pedimented chamber tomb, stelae
 * and a cypress, the keeper of the tombs glides a hand's breadth off the ground as a woman of pale
 * blue flame: long dark dress and shawl, long dark hair, glowing eyes, one hand reaching out at us
 * while her hem, shoulders and hair burn away into flickering tongues and little wisps float round
 * her. A tomb robber with a shovel and a lantern has seen a wisp and follows it off to the edge
 * of the world. The price: no strength in her arms, so the sarcophagus he opened still lies with
 * its lid half off.
 */
export function fatuo(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const STONE = 0x3e4660;
  const FLAME = 0x9fe8ff;
  const DRESS = 0x1e2236;
  const F = octagonBase(kit, 0x16182a);
  const G = floor(kit, F, 0.06, 0x262a3a, 0x1a1e2c, 0.5);

  // The chamber tomb with its pediment, stelae, a cypress.
  const tomb = box(1.0, 1.25, 0.8, STONE, -1.1, G, -1.25, { delay: 0.1, ink: 1.02 });
  decorate(tomb, new BoxGeometry(0.36, 0.7, 0.01), 0x10121c, [[0, 0.35, 0.405]]);
  decorate(tomb, new BoxGeometry(1.0, 0.06, 0.02), 0x5d6680, [[0, 1.12, 0.405]]);
  const gable = new Shape();
  gable.moveTo(-0.58, 0);
  gable.lineTo(0.58, 0);
  gable.lineTo(0, 0.36);
  gable.closePath();
  add(new ExtrudeGeometry(gable, { depth: 0.86, bevelEnabled: false }).translate(0, 0, -0.43), 0x4a5370, -1.1, G + 1.25, -1.25, { delay: 0.16 });
  [
    [0.55, -1.45, 1.15, 0.5],
    [1.35, -0.95, 0.85, 0.42],
  ].forEach(([x, z, h, w], i) => {
    const slab = box(w, h, 0.16, STONE, x, G, z, { delay: 0.2 + i * 0.05, rotation: [0, -0.3, 0] });
    decorate(slab, new BoxGeometry(w * 0.6, 0.03, 0.01), 0x5d6680, [
      [0, h * 0.65, 0.085],
      [0, h * 0.55, 0.085],
    ]);
    add(new CylinderGeometry(w / 2, w / 2, 0.16, 16).rotateX(Math.PI / 2), STONE, x, G + h - w / 2, z, { delay: 0.22 + i * 0.05, rotation: [0, -0.3, 0] });
  });
  cylinder(0.06, 0.08, 0.4, 0x3e3028, 1.6, G, -1.55, { delay: 0.3 });
  add(new ConeGeometry(0.32, 2.0, 10), 0x1f4a3a, 1.6, G + 0.3, -1.55, { delay: 0.34 });

  // The opened sarcophagus, its lid slid half off.
  box(1.0, 0.45, 0.5, 0x4a5068, -1.3, G, 0.85, { delay: 0.4, rotation: [0, 0.5, 0] });
  box(1.05, 0.1, 0.56, 0x5d6680, -1.05, G + 0.42, 1.05, { delay: 0.45, rotation: [0.25, 0.75, -0.12] });

  // Fatuo, built at the origin, then floated and leaning at us.
  const H = 2.35;
  const u = H / 2.4;
  const keeper = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: H,
    build: "slim",
    skin: 0xdfe4ee,
    hair: { style: "long", color: 0x0e0e16 },
    face: { mouth: "smirk", brows: "angry", eyes: FLAME, glow: true },
    top: { kind: "dress", color: DRESS },
    cape: 0x2a2e48,
    scarf: 0x2a2e48,
    arms: [
      [-0.2, 1.65, 0.72],
      [0.65, 1.45, -0.25],
    ],
    delay: 0.8,
  });
  keeper.parts[0].visible = false;
  keeper.parts[1].visible = false;
  // Tongues of blue flame: down from the hem, up from her shoulders and hair, off her arms.
  const flames: Group[] = [];
  const tongue = (at: Point, size: number, lean: [number, number], color: number, delay: number) => {
    const part = add(new ConeGeometry(0.085 * size, 0.34 * size, 6), color, at[0], at[1], at[2], { delay, flat: true, noInk: true, rotation: [lean[0], 0, lean[1]] });
    flames.push(part);
  };
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    const r = 0.25 * 1.6 * u;
    tongue([Math.sin(a) * r, 0.1 * u, Math.cos(a) * r * 0.8], 1.1 + (k % 3) * 0.3, [Math.cos(a) * 1.15, -Math.sin(a) * 1.15], k % 2 ? FLAME : CYAN, 1.3 + k * 0.02);
  }
  [
    [-0.36, 1.68, 0, 0.3],
    [0.36, 1.68, 0, -0.3],
    [-0.15, 2.42, -0.1, 0.2],
    [0.12, 2.45, -0.12, -0.25],
    [0, 2.3, -0.25, 0],
    [-0.25, 2.1, -0.18, 0.5],
    [0.25, 2.05, -0.18, -0.5],
  ].forEach(([x, y, z, lean], k) => tongue([x * u, y * u, z], 1.1 + (k % 2) * 0.4, [-0.4, lean], k % 2 ? CYAN : FLAME, 1.4 + k * 0.02));
  keeper.elbows.forEach((elbow, i) => {
    const hand = keeper.hands[i];
    [0.3, 0.7].forEach((k, j) => tongue([elbow[0] + (hand[0] - elbow[0]) * k, elbow[1] + (hand[1] - elbow[1]) * k, elbow[2] + (hand[2] - elbow[2]) * k], 0.7, [0.3 - j * 0.6, i ? -0.4 : 0.4], FLAME, 1.5));
  });
  const flicker = flames.map((_, k) => 1.8 + (k % 5) * 0.6);
  const ghost = new Group();
  tomb.parent?.add(ghost);
  ghost.position.set(-0.1, G + 0.4, 0.25);
  ghost.rotation.order = "YXZ";
  ghost.rotation.set(0.22, 0.35, 0);
  [...keeper.parts, ...flames].forEach((part) => ghost.add(part));

  // The wisps: little flames afloat, one leading the robber off the edge.
  const wisp = (at: Point, delay: number) => {
    const core = ball(0.07, FLAME, at[0], at[1], at[2], { delay, flat: true, noInk: true });
    const tip = add(new ConeGeometry(0.06, 0.18, 6), CYAN, at[0], at[1] + 0.1, at[2], { delay: delay + 0.03, flat: true, noInk: true });
    return [core, tip];
  };
  const wisps = [
    [-0.85, G + 2.2, -0.35],
    [0.85, G + 2.5, -0.6],
    [-0.6, G + 1.2, 0.6],
    [2.0, G + 1.7, 0.35],
  ].map((at, k) => wisp(at as Point, 1.7 + k * 0.05));
  const wispRest = wisps.map((pair) => pair.map((part) => part.position.clone()));

  // The tomb robber, lantern held out after the last wisp.
  const robber = figure(kit, {
    x: 1.35,
    z: 0.4,
    y: G,
    facing: 1.25,
    height: 2.2,
    build: "normal",
    skin: 0xd8a888,
    face: { mouth: "open", brows: "raised" },
    headwear: { kind: "cap", color: 0x3a3428, accent: 0x2a2620 },
    top: { kind: "coat", color: 0x4a3e34, accent: 0x5e5044 },
    bottom: { kind: "trousers", color: 0x2e2a26 },
    arms: [
      [-0.12, 1.55, 0.6],
      [0.3, 1.75, -0.1],
    ],
    legs: "stride",
    delay: 1.0,
  });
  const [lh, sh] = robber.hands;
  limb(kit, [sh[0] - 0.35, sh[1] - 0.5, sh[2] + 0.2], [sh[0] + 0.2, sh[1] + 0.35, sh[2] - 0.12], 0.025, 0.025, 0x5e4a3a, { delay: 1.4 });
  box(0.18, 0.04, 0.22, 0x8a93a3, sh[0] + 0.24, sh[1] + 0.35, sh[2] - 0.14, { delay: 1.45, rotation: [0.4, 1.25, 0.5] });
  const swing = new Group();
  tomb.parent?.add(swing);
  swing.position.set(...lh);
  const lantern = [
    box(0.012, 0.12, 0.012, 0x23222b, 0, -0.12, 0, { delay: 1.45, noInk: true }),
    box(0.16, 0.2, 0.16, ORANGE, 0, -0.32, 0, { delay: 1.5, flat: true }),
    add(new ConeGeometry(0.12, 0.08, 4), 0x23222b, 0, -0.12, 0, { delay: 1.52, rotation: [0, Math.PI / 4, 0] }),
  ];
  decorate(lantern[1], new BoxGeometry(0.08, 0.1, 0.165), YELLOW, [[0, 0.1, 0]]);
  lantern.forEach((part) => swing.add(part));

  tick((t) => {
    // She glides and sways; every tongue of flame flickers; the wisps bob.
    ghost.position.y = G + 0.4 + Math.sin(t * 1.6) * 0.06;
    ghost.rotation.z = Math.sin(t * 0.9) * 0.04;
    flames.forEach((part, k) => part.children[0].scale.set(1, 1 + Math.sin(t * flicker[k] * 3 + k) * 0.25, 1));
    wisps.forEach((pair, k) =>
      pair.forEach((part, j) => {
        const r = wispRest[k][j];
        part.position.set(r.x + Math.sin(t * 0.8 + k * 1.7) * 0.12, r.y + Math.sin(t * 1.9 + k) * 0.1, r.z + Math.cos(t * 0.8 + k * 1.7) * 0.08);
      }),
    );
    swing.rotation.z = Math.sin(t * 2.2) * 0.25;
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
