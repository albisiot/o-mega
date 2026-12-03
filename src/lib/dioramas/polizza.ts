import { BoxGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry } from "three";
import { INK, YELLOW, aim, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { facade, floor, lamp, rubble } from "@/lib/diorama-props";

/**
 * Polizza (P385): the Agenzia's bodyguard walks unhurried out of a collapsing palazzo in the
 * old town at night, charcoal three-piece suit, round steel glasses, completely calm: a falling
 * beam has broken on the forearm he raised over his head, and with the other hand he
 * straightens his tie while lumps of masonry bounce off his shoulders. On the corner the street
 * clock ticks towards midnight, when his premium runs out; after that, we'll talk.
 */
export function polizza(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick } = kit;
  const SUIT = 0x3c3e48;
  const WOOD = 0x6a5240;
  const STONE = 0x6a6e86;
  const F = octagonBase(kit, 0x1b1a24);
  const G = floor(kit, F, 0.06, 0x2c2a38, 0x1e1c28, 0.28);

  // The palazzo coming down: a gap torn out of its top corner, its stones on the street.
  const wall = facade(kit, 0.35, -1.5, G, 0.1, { width: 2.4, height: 3.0, color: 0x3a3050, windows: 3, floors: 3, balcony: true, lit: 0x9fd8ff });
  decorate(wall, new BoxGeometry(0.55, 0.5, 0.012), 0x14121c, [
    [0.92, 2.72, 0.156, 0.3],
    [0.75, 2.45, 0.156, -0.4],
  ]);
  rubble(kit, 1.0, -0.6, G, 0.4, 7, 0.45, STONE);
  lamp(kit, -1.45, -0.95, G, 0.3, 2.3, 0x9fd8ff);

  // The street clock: a minute to midnight.
  const CX = -1.35;
  const CZ = 0.85;
  const yaw = 0.35;
  cylinder(0.045, 0.06, 2.2, 0x23222b, CX, G, CZ, { delay: 0.35 }, 8);
  const clock = add(new CylinderGeometry(0.3, 0.3, 0.1, 24).rotateX(Math.PI / 2), 0x23222b, CX, G + 2.2, CZ, { delay: 0.4, rotation: [0, yaw, 0] });
  decorate(clock, new CylinderGeometry(0.25, 0.25, 0.01, 24).rotateX(Math.PI / 2), 0xf0ead8, [[0, 0.3, 0.052]]);
  decorate(clock, new BoxGeometry(0.035, 0.14, 0.01), INK, [[0, 0.37, 0.062]]);
  decorate(clock, new BoxGeometry(0.02, 0.04, 0.01), INK, [0, 1, 2, 3].map((k) => [Math.sin((k * Math.PI) / 2) * 0.2, 0.3 + Math.cos((k * Math.PI) / 2) * 0.2, 0.06, (-k * Math.PI) / 2] as [number, number, number, number]));
  const minute = add(new BoxGeometry(0.022, 0.21, 0.01).translate(0, 0.105, 0), YELLOW, CX + Math.sin(yaw) * 0.075, G + 2.5, CZ + Math.cos(yaw) * 0.075, { delay: 0.5, flat: true, noInk: true, rotation: [0, yaw, 0.2] });

  // Polizza, striding out: left forearm up over his head, right hand at his tie.
  const guard = figure(kit, {
    x: 0.15,
    z: 0.45,
    y: G,
    facing: 0.3,
    height: 2.6,
    build: "heavy",
    skin: 0x5a3a2a,
    hair: { style: "bald", color: 0x2a201c },
    face: { mouth: "neutral", brows: "calm", beard: "goatee", beardColor: 0xa8a8a8, glasses: "round", glassesColor: 0xb8c0cc },
    top: { kind: "suit", color: SUIT, accent: 0xd0ccc4, tie: 0x1c1a24 },
    bottom: { kind: "trousers", color: SUIT },
    shoes: 0x16141a,
    arms: [
      [-0.04, 1.66, 0.42],
      [0.05, 2.75, 0.22],
    ],
    legs: "stride",
    delay: 0.8,
  });
  // The waistcoat under the jacket, buttoned up.
  decorate(guard.parts[7], new BoxGeometry(0.17, 0.32, 0.01), 0x30323a, [[0, 0.24, 0.316]]);

  // The beam: its top half rests broken on his forearm, the bottom half lies at his feet.
  const contact = guard.at(0.16, 2.66, 0.2);
  const top: Point = [1.2, G + 3.05, -1.25];
  const { length, rotation } = aim(contact, top);
  const beam = box(0.16, length, 0.16, WOOD, ...contact, { delay: 1.5, rotation });
  decorate(beam, new ConeGeometry(0.05, 0.16, 5).rotateX(Math.PI), 0xc8a47a, [
    [0.04, -0.04, 0.03],
    [-0.04, -0.03, -0.03],
  ]);
  box(0.85, 0.15, 0.15, WOOD, -0.55, G, 1.05, { delay: 1.55, rotation: [0, 0.6, 0.06] });

  // Lumps of masonry falling, striking his shoulders and arm or the street, and bouncing away.
  const falls = (
    [
      [0.5, 1.95, 0, 1.2, 0.4],
      [0.26, 2.55, 0.2, 0.95, 0.95],
      [-0.5, 1.95, 0, -1.15, 0.3],
      [0.75, 0.05, -0.5, 1.05, -0.3],
      [0.95, 0.05, 0.55, 1.3, 0.95],
      [-0.7, 0.05, -0.45, -1.05, -0.1],
    ] as const
  ).map(([hx, hy, hz, ex, ez], k) => {
    const hit = guard.at(hx, hy, hz);
    const end = guard.at(ex, 0.05, ez);
    const from: Point = [hit[0] + 0.15, G + 3.5, hit[2] - 0.25];
    const lump = add(new DodecahedronGeometry(0.07 + (k % 3) * 0.025), k % 2 ? STONE : 0x8a8ea4, ...from, { delay: 1.6 + k * 0.03, rotation: [k, k * 2, 0] });
    return { lump, from, hit, end, phase: k / 6 };
  });

  const lerp = (a: Point, b: Point, s: number): Point => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
  tick((t) => {
    // One tick a second, from two minutes to midnight up to the hour, then again.
    minute.rotation.z = 0.2 - (Math.floor(t) % 12) * 0.018;
    falls.forEach(({ lump, from, hit, end, phase }) => {
      const u = (t * 0.45 + phase) % 1;
      if (u < 0.5) lump.position.set(...lerp(from, hit, (u / 0.5) ** 2));
      else {
        const s = (u - 0.5) / 0.5;
        const p = lerp(hit, end, s);
        lump.position.set(p[0], p[1] + Math.sin(Math.PI * s) * 0.35 * (1 - s * 0.5), p[2]);
      }
      lump.rotation.set(t * 2 + phase * 6, t * 3, 0);
      lump.visible = u < 0.96;
    });
  });

  return { width: 4.9, height: 4.6, lookY: 1.7 };
}
