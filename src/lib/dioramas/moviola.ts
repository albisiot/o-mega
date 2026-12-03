import { BoxGeometry, CatmullRomCurve3, Color, CylinderGeometry, Group, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, cable, colorOf, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, railing, rubble } from "@/lib/diorama-props";

/**
 * Moviola (P410): in an alley of the Fosse a tenement's corner has come down, and the tiny
 * grandmother of the Ruocco, white bun, black fringed shawl over a buttoned flowered dress, holds
 * up one hand and plays it backwards: the blocks fly up off the rubble and back into the wall,
 * one after the other, while a strip of film winds off the reel over her palm round her. Now
 * and then she glitches, pieces of her jumping aside in magenta and cyan, and at the end of the
 * take the wall snaps back to rubble and she does it again. The price: eighty-two years old,
 * nothing in her arms or legs, she stands on her stick.
 */
export function moviola(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick } = kit;
  const PLASTER = 0x9a6a5a;
  const BLOCK = [0x9a5a48, 0x8a4e40, 0xa46656];
  const F = octagonBase(kit, 0x1d1a24);
  const G = floor(kit, F, 0.06, 0x3a3644, 0x28242f, 0.3);

  // The tenement: the whole left side with its windows and balcony, the right side broken off.
  const left = box(1.0, 3.0, 0.3, PLASTER, -1.25, G, -1.35, { delay: 0.1, ink: 1.02 });
  decorate(left, new BoxGeometry(0.28, 0.45, 0.012), 0x141a26, [
    [-0.18, 0.6, 0.156],
    [0.2, 0.6, 0.156],
    [0.2, 2.35, 0.156],
  ]);
  decorate(left, new BoxGeometry(0.28, 0.45, 0.012), YELLOW, [[-0.18, 2.35, 0.156]]);
  decorate(left, new BoxGeometry(0.34, 0.6, 0.012), 0x2a2030, [[0.05, 1.55, 0.156]]);
  box(0.8, 0.06, 0.32, 0x6a6470, -1.25, G + 1.25, -1.05, { delay: 0.2 });
  railing(kit, [-1.62, -0.9], [-0.88, -0.9], G + 1.31, 0.22, 0.32);
  const right = box(1.2, 1.4, 0.3, PLASTER, -0.15, G, -1.35, { delay: 0.14, ink: 1.02 });
  decorate(right, new BoxGeometry(0.28, 0.45, 0.012), 0x141a26, [
    [-0.3, 0.7, 0.156],
    [0.3, 0.7, 0.156],
  ]);
  rubble(kit, -0.2, -0.75, G, 0.3, 8, 0.45, 0x8a4e40);

  // The blocks: each flies from the rubble back to its place in the wall, in turn.
  const blocks = Array.from({ length: 24 }, (_, k) => {
    const slot = new Vector3(-0.6 + (k % 4) * 0.3, G + 1.4 + Math.floor(k / 4) * 0.25, -1.35);
    const pile = new Vector3(-0.65 + ((k * 37) % 9) * 0.1, G + ((k * 7) % 3) * 0.06, -0.85 + ((k * 13) % 5) * 0.1);
    const part = box(0.29, 0.24, 0.29, BLOCK[k % 3], pile.x, pile.y, pile.z, { delay: 0.3 + k * 0.01 });
    return { part, slot, pile, spin: (k * 1.7) % 3 };
  });

  // Moviola, one hand up, the other on her stick.
  const nonna = figure(kit, {
    x: 0.45,
    z: 0.45,
    y: G,
    facing: 0.15,
    height: 1.95,
    skin: 0xe0b8a0,
    hair: { style: "bun", color: 0xeceef2 },
    face: { mouth: "smile", brows: "raised", marks: 0xc09080 },
    top: { kind: "dress", color: 0x2a2440 },
    shoes: 0x1a1820,
    arms: [
      [-0.55, 1.95, 0.3],
      [0.38, 0.82, 0.24],
    ],
    delay: 0.8,
  });
  const u = 1.95 / 2.4;
  const parts = [...nonna.parts];
  // Flowers on the dress: on the skirt (part 2) and the bodice (part 3).
  const skirt = 0.96 * u;
  const flowerSpots = (part: number, height: number, bottom: number, top: number, squash: number) =>
    decorate(
      parts[part],
      new BoxGeometry(0.04, 0.04, 0.012),
      [0xe07aa0, 0x6ab0c0][part % 2],
      [0.15, 0.45, 0.75].flatMap((h, row) =>
        [-0.9, -0.3, 0.3, 0.9].map((a) => {
          const r = bottom + (top - bottom) * h + 0.005;
          return [Math.sin(a + row * 0.3) * r, h * height, Math.cos(a + row * 0.3) * r * squash, a] as [number, number, number, number];
        }),
      ),
    );
  flowerSpots(2, skirt, 0.3 * u * 1.6, 0.3 * u * 1.05, 0.8);
  flowerSpots(3, 0.7 * u, 0.3 * u, 0.35 * u, 0.72);
  // Her black shawl over the shoulders, fringed.
  const shawlAt = nonna.at(0, 1.72 * u - 0.36, 0);
  const shawl = add(new CylinderGeometry(0.14, 0.4, 0.42, 16).scale(1, 1, 0.78), 0x1a1820, ...shawlAt, { delay: 1.3, rotation: [0, 0.15, 0] });
  decorate(
    shawl,
    new BoxGeometry(0.015, 0.09, 0.015),
    0x1a1820,
    Array.from({ length: 11 }, (_, k) => {
      const a = -1.6 + k * 0.32;
      return [Math.sin(a) * 0.39, -0.04, Math.cos(a) * 0.31] as Point;
    }),
  );
  parts.push(shawl);
  const [, stickHand] = nonna.hands;
  cylinder(0.022, 0.022, stickHand[1] - G, 0x6a4a30, stickHand[0] + 0.02, G, stickHand[2] + 0.02, { delay: 1.2 }, 6);
  add(new TorusGeometry(0.05, 0.02, 6, 12, Math.PI), 0x6a4a30, stickHand[0] - 0.03, stickHand[1] - 0.02, stickHand[2] + 0.02, { delay: 1.25, rotation: [0, 0.15, 0] });

  // The film: a strip of frames winding from the wall round her, rewinding.
  const hand = nonna.hands[0];
  const path: Point[] = [
    [-0.35, G + 2.3, -1.0],
    [-0.45, G + 2.75, -0.2],
    [hand[0] - 0.1, hand[1] + 0.35, hand[2] + 0.2],
    [0.85, G + 2.0, 0.85],
    [1.05, G + 1.3, 0.2],
    [0.35, G + 0.9, -0.25],
    [-0.15, G + 0.6, 0.45],
    [0.4, G + 0.35, 1.25],
    [1.15, G + 0.2, 1.1],
  ];
  const curve = new CatmullRomCurve3(path.map((p) => new Vector3(...p)));
  cable(kit, path, 0.012, 0x2a2634, 1.35);
  // The reel over her palm, spinning backwards.
  const reel = new Group();
  reel.position.set(hand[0] - 0.1, hand[1] + 0.35, hand[2] + 0.2);
  const disc = add(new CylinderGeometry(0.2, 0.2, 0.04, 24).rotateX(Math.PI / 2), 0x16141c, 0, 0, 0, { delay: 1.3 });
  decorate(disc, new CylinderGeometry(0.045, 0.045, 0.01, 10).rotateX(Math.PI / 2), CYAN, [0, 1, 2, 3, 4].map((k) => [Math.cos(k * 1.2566) * 0.11, 0.2 + Math.sin(k * 1.2566) * 0.11, 0.022] as Point));
  decorate(disc, new CylinderGeometry(0.035, 0.035, 0.012, 10).rotateX(Math.PI / 2), MAGENTA, [[0, 0.2, 0.022]]);
  disc.parent?.add(reel);
  disc.position.set(0, -0.2, 0);
  reel.add(disc);
  const frames = Array.from({ length: 18 }, (_, k) => {
    const frame = box(0.2, 0.15, 0.015, 0x16141c, 0, 0, 0, { delay: 1.4 + k * 0.02, noInk: true });
    decorate(frame, new BoxGeometry(0.14, 0.09, 0.01), k % 3 ? CYAN : 0x5ab0d0, [[0, 0.075, 0.009]]);
    decorate(frame, new BoxGeometry(0.02, 0.015, 0.01), MAGENTA, [
      [-0.07, 0.137, 0.009],
      [0, 0.137, 0.009],
      [0.07, 0.137, 0.009],
      [-0.07, 0.013, 0.009],
      [0, 0.013, 0.009],
      [0.07, 0.013, 0.009],
    ]);
    return frame;
  });

  const tints = parts.map((part) => colorOf(part).clone());
  const rest = parts.map((part) => part.position.x);
  const flash = [new Color(MAGENTA), new Color(CYAN)];
  const point = new Vector3();
  const tangent = new Vector3();
  tick((t) => {
    reel.rotation.set(0, 0.35, t * 2.5);
    // One take lasts six seconds; at t = 0 it is halfway through.
    const take = (t + 2.6) % 6;
    blocks.forEach(({ part, slot, pile, spin }, k) => {
      const s = Math.min(1, Math.max(0, (take - k * 0.18) / 0.9));
      const e = 1 - (1 - s) ** 2;
      part.position.set(pile.x + (slot.x - pile.x) * e, pile.y + (slot.y - pile.y) * e + Math.sin(Math.PI * s) * 0.5, pile.z + (slot.z - pile.z) * e);
      part.rotation.set(spin * (1 - e), spin * 2 * (1 - e), spin * 0.5 * (1 - e));
    });
    frames.forEach((frame, k) => {
      const s = (k / frames.length + t * 0.08) % 1;
      curve.getPointAt(s, point);
      curve.getTangentAt(s, tangent);
      frame.position.set(point.x, point.y - 0.075, point.z);
      frame.rotation.set(0, Math.atan2(-tangent.z, tangent.x), Math.asin(Math.max(-1, Math.min(1, tangent.y))) * 0.8);
    });
    // The glitch: now and then pieces of her jump sideways and flash.
    const beat = Math.floor(t * 9);
    parts.forEach((part, i) => {
      const noise = Math.sin(beat * 12.9898 + i * 78.233) * 43758.5453;
      const hit = t > 2 && Math.floor(t * 0.7) % 3 === 0 && noise - Math.floor(noise) > 0.78;
      part.position.x = rest[i] + (hit ? (i % 2 ? 0.08 : -0.08) : 0);
      colorOf(part).copy(hit ? flash[i % 2] : tints[i]);
    });
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
