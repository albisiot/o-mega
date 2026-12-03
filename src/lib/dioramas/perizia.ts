import { BoxGeometry, Color, CylinderGeometry, Group, TorusGeometry, Vector3 } from "three";
import { MAGENTA, aim, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Perizia (P398): the Agenzia's loss adjuster on the landing of an old palazzo, sleek black
 * ponytail, a long camel trench coat over a dark turtleneck, her eyes glowing pale gold. She
 * side-kicks the door in, splinters flying, and her eyes see straight through the wall at the
 * back: glowing magenta outlines of two men hiding behind it, one pressed to the plaster with a
 * hand over his mouth, the other crouched on a sack of loot. The price: no strength and no fists,
 * her only weapon is the claim form on her clipboard.
 */
export function perizia(kit: Kit): Framing {
  const { box, decorate, tick } = kit;
  const PLASTER = 0x4a4660;
  const WOOD = 0x5e4a3a;
  const COAT = 0xb08a58;
  const GLOW = 0xffe08a;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x3a3242, 0x2a2432, 0.35);

  // The wall at the back, and through it what she sees: two glowing outlines behind the plaster.
  const back = box(3.0, 2.25, 0.2, PLASTER, 0.05, G, -1.4, { delay: 0.1, ink: 1.02 });
  decorate(back, new BoxGeometry(2.96, 0.1, 0.01), 0x3a3650, [[0, 0.05, 0.101]]);
  // Each man a dim violet shape inside a glowing magenta outline, drawn on the wall's face.
  const disc = (r: number, sx: number, sy: number) => new CylinderGeometry(r, r, 0.01, 24).rotateX(Math.PI / 2).scale(sx, sy, 1);
  const ring = (r: number, sx: number, sy: number) => new TorusGeometry(r, 0.022, 4, 28).scale(sx, sy, 1);
  decorate(back, disc(0.12, 1, 1.1), 0x3a2458, [[0.45, 1.72, 0.103], [1.12, 1.0, 0.103]]);
  decorate(back, disc(0.26, 0.75, 1.5), 0x3a2458, [[0.45, 1.12, 0.103]]);
  decorate(back, disc(0.24, 1.1, 0.85), 0x3a2458, [[1.08, 0.62, 0.103, -0.4]]);
  decorate(back, disc(0.18, 1, 0.9), 0x3a2458, [[1.38, 0.3, 0.103]]);
  const outlines = [
    decorate(back, ring(0.12, 1, 1.1), MAGENTA, [[0.45, 1.72, 0.108], [1.12, 1.0, 0.108]]),
    decorate(back, ring(0.26, 0.75, 1.5), MAGENTA, [[0.45, 1.12, 0.108]]),
    decorate(back, ring(0.24, 1.1, 0.85), MAGENTA, [[1.08, 0.62, 0.108, -0.4]]),
    decorate(back, ring(0.18, 1, 0.9), MAGENTA, [[1.38, 0.3, 0.108]]),
    decorate(back, new BoxGeometry(0.06, 0.6, 0.01), MAGENTA, [
      [0.36, 0.42, 0.108, 0.04],
      [0.54, 0.42, 0.108, -0.04],
      [0.58, 1.48, 0.108, -0.9],
      [0.88, 0.3, 0.108, 1.1],
    ]),
  ];

  // The wall on the left with its doorway; the door kicked in, swinging on its hinge.
  const DX = -1.6;
  box(0.2, 2.25, 1.05, PLASTER, DX, G, -0.82, { delay: 0.14, ink: 1.02 });
  box(0.2, 2.25, 0.35, PLASTER, DX, G, 0.675, { delay: 0.16, ink: 1.02 });
  box(0.2, 0.35, 0.8, PLASTER, DX, G + 1.9, 0.1, { delay: 0.18, ink: 1.02 });
  [-0.3, 0.5].forEach((z, k) => box(0.24, 1.9, 0.06, WOOD, DX, G, z, { delay: 0.2 + k * 0.02 }));
  const door = box(0.06, 1.86, 0.78, 0x6a3a2a, 0, 0, 0.39, { delay: 0.25 });
  decorate(door, new BoxGeometry(0.07, 0.5, 0.5), 0x5a2e22, [
    [0, 0.5, 0],
    [0, 1.3, 0],
  ]);
  decorate(door, new BoxGeometry(0.08, 0.06, 0.06), 0xc8a050, [[0.02, 0.95, 0.3]]);
  const hinge = new Group();
  door.parent?.add(hinge);
  hinge.add(door);
  hinge.position.set(DX - 0.05, G + 0.02, -0.3);
  const splinters = Array.from({ length: 6 }, (_, k) =>
    box(0.03, 0.16 + (k % 3) * 0.05, 0.03, k % 2 ? 0xc8a070 : WOOD, DX + 0.1, G + 1.0 + (k % 3) * 0.2, 0.3, { delay: 1.6 + k * 0.03, rotation: [k, k * 2, k * 0.5] }),
  );

  // Perizia, side-kicking the door, leaning away from it, the clipboard held to her chest.
  const facing = -0.1;
  const u = 2.4 / 2.4;
  const woman = figure(kit, {
    x: -0.5,
    z: 0.35,
    y: G,
    facing,
    height: 2.4,
    build: "slim",
    skin: 0xe8c8a8,
    hair: { style: "ponytail", color: 0x14121c },
    face: { mouth: "frown", brows: "angry", eyes: GLOW, glow: true },
    top: { kind: "coat", color: COAT, accent: 0x1e1e26 },
    bottom: { kind: "trousers", color: 0x2a2630 },
    shoes: 0x1e1a1a,
    belt: 0x8a6a40,
    scarf: 0x1e1e26,
    arms: [
      [-0.6, 1.55, 0.3],
      [0.22, 1.42, 0.38],
    ],
    delay: 0.8,
  });
  const at = woman.at;
  const parts = [...woman.parts];
  parts.slice(0, 3).forEach((part) => (part.visible = false));
  const hip = at(-0.17 * u, 1.08 * u, 0);
  const knee = at(-0.6 * u, 1.3 * u, 0.06);
  const ankle = at(-1.02 * u, 1.36 * u, 0.04);
  const sole: Point = [ankle[0] + (ankle[0] - knee[0]) * 0.5, ankle[1], ankle[2] + (ankle[2] - knee[2]) * 0.5];
  const kick = [
    limb(kit, hip, knee, 0.125, 0.112, 0x2a2630, { delay: 1.0 }),
    limb(kit, knee, ankle, 0.108, 0.095, 0x2a2630, { delay: 1.04 }),
    box(0.13, 0.22, 0.32, 0x1e1a1a, ...ankle, { delay: 1.08, rotation: aim(ankle, sole).rotation }),
  ];
  // The clipboard and its claim form.
  const [, grip] = woman.hands;
  const board = box(0.26, 0.34, 0.025, 0x8a6a40, grip[0] + 0.02, grip[1] - 0.2, grip[2] + 0.08, { delay: 1.3, rotation: [-0.3, facing + 0.2, 0] });
  decorate(board, new BoxGeometry(0.22, 0.26, 0.01), 0xf0ece0, [[0, 0.15, 0.016]]);
  decorate(board, new BoxGeometry(0.16, 0.02, 0.01), 0x6a6f80, [0.22, 0.17, 0.12, 0.07].map((y) => [0, y, 0.022] as Point));
  decorate(board, new BoxGeometry(0.08, 0.05, 0.01), 0xc8ccd6, [[0, 0.33, 0.016]]);

  // Lean the whole of her away from the kick, about her standing foot.
  const forward = new Vector3(Math.sin(facing), 0, Math.cos(facing));
  const pivot = new Vector3(...at(0.17 * u, 0, 0.03));
  const lean = new Group();
  lean.position.copy(pivot);
  woman.headPart.parent?.add(lean);
  [...parts, ...kick, board].forEach((part) => {
    part.position.sub(pivot);
    lean.add(part);
  });
  lean.quaternion.setFromAxisAngle(forward, -0.22);

  const pink = new Color(MAGENTA);
  const violet = new Color(0xb06aff);
  tick((t) => {
    // The door bounces on its hinge, splinters fly and fall; the outlines pulse.
    const s = (t * 0.5) % 1;
    hinge.rotation.y = -1.05 - (s < 0.2 ? Math.sin((s / 0.2) * Math.PI) * 0.25 : 0);
    splinters.forEach((splinter, k) => {
      const v = (s + k * 0.13) % 1;
      splinter.position.set(DX - 0.05 - v * (0.5 + k * 0.08), G + 1.0 + (k % 3) * 0.2 + v * 0.5 - v * v * 1.3, 0.3 - v * (k - 2.5) * 0.15);
      splinter.rotation.z = k + v * 6;
    });
    const k = (Math.sin(t * 2.2) + 1) / 2;
    outlines.forEach((material) => material.color.lerpColors(pink, violet, k));
  });

  return { width: 4.9, height: 4.3, lookY: 1.45 };
}
