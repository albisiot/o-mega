import { BoxGeometry, Group, TorusGeometry, Vector3 } from "three";
import { MAGENTA, ORANGE, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { facade, floor, rubble } from "@/lib/diorama-props";

/**
 * Polvere (P365): in front of the Ruoccos' house in the Fosse, its door nailed shut against the
 * eviction notice, the cousin in a dusty grey overall and white hard hat twists away from an
 * enforcer's crowbar. Where it swings, half of her is plaster dust already: her left arm and leg
 * are clouds, and the dust pours out of her shoulder into a white fist that hits back at his
 * face. The price: she can't hold anything, and her own sledgehammer lies where it fell through
 * her hand.
 */
export function polvere(kit: Kit): Framing {
  const { add, box, ball, decorate, tick, motes } = kit;
  const DUST = 0xe8e2d4;
  const GREY = 0x6a6a72;
  const F = octagonBase(kit, 0x1d1b26);
  const G = floor(kit, F, 0.06, 0x34303a, 0x24202a, 0.45);

  // The family's house: door boarded up, the blank notice pinned beside it, rubble at its foot.
  const house = facade(kit, 0, -1.55, G, 0.1, { width: 3.0, height: 2.3, color: 0x5a3a4e, windows: 3, floors: 2, door: true, lit: 0xffa630, shutters: 0x23707e });
  decorate(house, new BoxGeometry(0.5, 0.06, 0.03), 0x5e4a3a, [
    [0, 0.2, 0.17, 0.5],
    [0, 0.38, 0.17, -0.5],
  ]);
  decorate(house, new BoxGeometry(0.2, 0.27, 0.01), 0xf0ece0, [[0.38, 0.85, 0.157, 0.08]]);
  rubble(kit, 1.15, -1.05, G, 0.3, 7, 0.4);
  rubble(kit, -1.3, -0.95, G, 0.35, 5, 0.3);
  // An orange-and-white barrier left by the demolition crew.
  [-0.45, 0.45].forEach((dx) => limb(kit, [-1.5 + dx, G, 0.9 + dx * 0.4], [-1.5 + dx * 0.8, G + 0.6, 0.9 + dx * 0.32], 0.025, 0.025, 0x3a3a44, { delay: 0.35 }));
  const bar = box(1.0, 0.12, 0.04, ORANGE, -1.5, G + 0.55, 0.9, { delay: 0.4, rotation: [0, -0.38, 0] });
  decorate(bar, new BoxGeometry(0.12, 0.125, 0.045), 0xf0ece0, [-0.3, 0, 0.3].map((x) => [x, 0.06, 0] as Point));

  // Her sledgehammer, dropped.
  limb(kit, [-0.2, G + 0.04, 0.95], [0.35, G + 0.04, 0.72], 0.025, 0.025, ORANGE, { delay: 0.45 });
  box(0.13, 0.12, 0.26, 0x4a4f5c, 0.38, G, 0.71, { delay: 0.48, rotation: [0, 0.4, 0] });

  // The enforcer mid-swing, his crowbar going through where she was, a magenta arc behind it.
  const thug = figure(kit, {
    x: 1.35,
    z: 0.25,
    y: G,
    facing: -1.25,
    height: 2.45,
    build: "broad",
    skin: 0xd8a888,
    face: { mouth: "open", brows: "angry" },
    headwear: { kind: "beanie", color: 0x1a1a22, accent: 0x2a2a34 },
    top: { kind: "jacket", color: 0x2a2a3a, accent: 0x5a1a3a },
    bottom: { kind: "trousers", color: 0x22222c },
    shoes: 0x16141a,
    arms: [
      [0.0, 1.5, 0.6],
      [0.16, 1.42, 0.52],
    ],
    legs: "stride",
    delay: 0.6,
  });
  const grip = thug.hands[0];
  const dir = [Math.sin(-1.25), 0, Math.cos(-1.25)];
  const tip: Point = [grip[0] + dir[0] * 0.95, grip[1] - 0.12, grip[2] + dir[2] * 0.95];
  limb(kit, [grip[0] - dir[0] * 0.12, grip[1] + 0.02, grip[2] - dir[2] * 0.12], tip, 0.03, 0.03, 0x5a6070, { delay: 1.1 });
  limb(kit, tip, [tip[0] + 0.04, tip[1] - 0.14, tip[2] + 0.1], 0.03, 0.022, 0x5a6070, { delay: 1.15 });
  add(new TorusGeometry(0.95, 0.03, 4, 28, 1.5).rotateX(Math.PI / 2), MAGENTA, 1.35, G + 1.42, 0.25, { delay: 1.2, flat: true, noInk: true, rotation: [0, -2.9, 0] });
  add(new TorusGeometry(0.85, 0.02, 4, 28, 1.3).rotateX(Math.PI / 2), 0xc02060, 1.35, G + 1.5, 0.25, { delay: 1.22, flat: true, noInk: true, rotation: [0, -2.95, 0] });

  // Polvere, built at the origin, then leaning away from the blow.
  const H = 2.3;
  const u = H / 2.4;
  const her = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: H,
    build: "slim",
    skin: 0xc89a6a,
    hair: { style: "short", color: 0x1a1414 },
    face: { mouth: "frown", brows: "angry" },
    headwear: { kind: "hardhat", color: 0xeeeae0, accent: 0xdcd6c8 },
    top: { kind: "jacket", color: GREY, accent: 0x8a8a92 },
    bottom: { kind: "trousers", color: GREY },
    shoes: 0x2a2622,
    arms: [[-0.42, 1.78, 0.32], "down"],
    legs: "wide",
    delay: 0.8,
  });
  // Her left arm and shin are gone to dust.
  [4, 5, 14, 15, 16, 17].forEach((i) => (her.parts[i].visible = false));
  decorate(her.parts[7], new BoxGeometry(0.1, 0.12, 0.02), DUST, [
    [0.2 * u, 0.5 * u, 0.12 * u],
    [0.24 * u, 0.2 * u, 0.08 * u],
  ]);
  const group = new Group();
  house.parent?.add(group);
  group.position.set(-0.45, G, 0.35);
  group.rotation.order = "YXZ";
  group.rotation.set(0, 0.75, 0.16);
  const local = (p: Point): Point => {
    const v = new Vector3(...p).sub(group.position).applyQuaternion(group.quaternion.clone().invert());
    return [v.x, v.y, v.z];
  };

  // The dust: a stream from her shoulder to a fist at his face, a swirl where her shin was.
  const dust: Group[] = [];
  const face = local(thug.head);
  const S: Point = [0.33 * u, 1.62 * u, 0.04];
  const E: Point = [face[0] * 0.78, face[1] - 0.25, face[2] * 0.78];
  const C: Point = [(S[0] + E[0]) / 2 + 0.1, Math.min(S[1], E[1]) - 0.15, (S[2] + E[2]) / 2 - 0.1];
  const bezier = (s: number): Point => [0, 1, 2].map((k) => (1 - s) ** 2 * S[k] + 2 * s * (1 - s) * C[k] + s * s * E[k]) as Point;
  for (let k = 0; k < 10; k++) {
    const p = bezier(k / 10);
    const r = 0.05 + k * 0.009;
    dust.push(ball(r, DUST, p[0], p[1] - r, p[2], { delay: 1.3 + k * 0.03 }));
  }
  const d = new Vector3(E[0] - C[0], E[1] - C[1], E[2] - C[2]).normalize();
  const fist: Group[] = [ball(0.2, DUST, E[0], E[1] - 0.2, E[2], { delay: 1.65 })];
  for (let k = 0; k < 4; k++) fist.push(ball(0.085, 0xf4f0e6, E[0] + d.x * 0.17, E[1] + (k - 1.5) * 0.1 - 0.085 + d.y * 0.17, E[2] + d.z * 0.17, { delay: 1.7 + k * 0.02 }));
  fist.push(ball(0.08, 0xf4f0e6, E[0] + d.x * 0.08 - 0.05, E[1] - 0.24, E[2] + d.z * 0.08 + 0.12, { delay: 1.78 }));
  const knee: Point = [0.26 * u, 0.6 * u, 0.03];
  for (let k = 0; k < 6; k++) {
    const angle = k * 2.1;
    const r = 0.1 - k * 0.006;
    dust.push(ball(r, DUST, knee[0] + Math.cos(angle) * 0.08, knee[1] - k * 0.1 - r, knee[2] + Math.sin(angle) * 0.08, { delay: 1.3 + k * 0.03 }));
  }
  const specks: Group[] = [];
  for (let k = 0; k < 12; k++) {
    const p = bezier((k + 0.5) / 12);
    specks.push(ball(0.025, DUST, p[0] + Math.sin(k * 3.1) * 0.18, p[1] + Math.cos(k * 1.7) * 0.18, p[2] + Math.sin(k * 2.3) * 0.15, { delay: 1.5, flat: true, noInk: true }));
  }
  [...her.parts, ...dust, ...fist, ...specks].forEach((part) => group.add(part));
  motes(14, DUST, 0.025, [-0.6, G + 0.1, 0], [0.6, G + 2.2, 0.8], 1.5);

  const base = [...dust, ...fist, ...specks].map((part) => part.position.clone());
  tick((t) => {
    // The dust churns; the fist punches and draws back.
    const punch = Math.max(0, Math.sin(t * 2.6)) * 0.22;
    dust.forEach((part, i) => part.position.set(base[i].x + Math.sin(t * 3 + i) * 0.02, base[i].y + Math.cos(t * 2.5 + i * 1.3) * 0.02, base[i].z));
    fist.forEach((part, i) => part.position.copy(base[dust.length + i]).addScaledVector(d, punch));
    specks.forEach((part, i) => {
      const b = base[dust.length + fist.length + i];
      part.position.set(b.x + Math.sin(t * 1.5 + i) * 0.08, b.y + Math.sin(t * 2 + i * 2) * 0.06, b.z + Math.cos(t * 1.5 + i) * 0.08);
    });
    group.rotation.z = 0.16 + Math.sin(t * 2.6 + 0.5) * 0.03;
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
