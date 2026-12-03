import { BoxGeometry, CylinderGeometry, DodecahedronGeometry, Group, TorusGeometry } from "three";
import { CYAN, MAGENTA, YELLOW, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Sgombero (P396): the mother of the Ruocco in the Fosse at night, sturdy and tanned, grey-streaked
 * hair tied in a blue scarf, a faded blue work jacket and work gloves, in front of her tufa
 * house with the eviction notice pinned to the door. With a wide sweep of her arm the heap of
 * rubble at her side vanishes stone by stone in magenta flashes, and the stones drop out of the
 * air into the bed of the black Lete lab truck parked behind her. The price: she does not fight,
 * so in her other hand there is only a broom.
 */
export function sgombero(kit: Kit): Framing {
  const { add, box, decorate, tick } = kit;
  const STONE = 0x5a6078;
  const TUFA = 0x6e5e4c;
  const TRUCK = 0x1c1c26;
  const F = octagonBase(kit, 0x1c1a24);
  const G = floor(kit, F, 0.06, 0x332f36, 0x24212a, 0.45);

  // Her house: a tufa wall and a green door with the eviction notice she ignores.
  const house = box(1.7, 1.9, 0.3, TUFA, -0.95, G, -1.5, { delay: 0.1, ink: 1.02 });
  decorate(house, new BoxGeometry(0.55, 1.05, 0.01), 0x2f5a4a, [[-0.2, 0.525, 0.152]]);
  decorate(house, new BoxGeometry(0.22, 0.28, 0.01), 0xe8e4d8, [[-0.2, 0.75, 0.16]]);
  decorate(house, new CylinderGeometry(0.05, 0.05, 0.01, 12).rotateX(Math.PI / 2), MAGENTA, [[-0.15, 0.68, 0.166]]);
  decorate(house, new BoxGeometry(0.3, 0.3, 0.01), YELLOW, [[0.45, 1.35, 0.152]]);
  box(1.85, 0.08, 0.4, 0x5a4c3e, -0.95, G + 1.9, -1.5, { delay: 0.16 });

  // The black Lete truck, its tipper bed towards her.
  const truck: Group[] = [];
  const cab = box(0.6, 0.62, 0.72, TRUCK, 0.62, 0.22, 0, { delay: 0.3 });
  decorate(cab, new BoxGeometry(0.42, 0.22, 0.01), 0x16303e, [[0, 0.42, 0.361]]);
  decorate(cab, new BoxGeometry(0.01, 0.22, 0.5), 0x16303e, [[0.301, 0.42, 0]]);
  decorate(cab, new BoxGeometry(0.03, 0.05, 0.6), CYAN, [[0.3, 0.12, 0]]);
  truck.push(cab, box(1.65, 0.12, 0.72, 0x23222b, 0, 0.18, 0, { delay: 0.32 }));
  truck.push(box(0.12, 0.08, 0.3, CYAN, 0.62, 0.84, 0, { delay: 0.34, flat: true }));
  const bed = box(1.0, 0.08, 0.74, TRUCK, -0.32, 0.3, 0, { delay: 0.36 });
  [-0.36, 0.36].forEach((dz) => truck.push(box(1.0, 0.3, 0.04, TRUCK, -0.32, 0.38, dz, { delay: 0.38 })));
  truck.push(bed, box(0.04, 0.3, 0.74, TRUCK, -0.8, 0.38, 0, { delay: 0.4 }), box(0.04, 0.42, 0.74, TRUCK, 0.18, 0.38, 0, { delay: 0.4 }));
  [-0.55, 0.05, 0.62].forEach((dx) =>
    [-0.37, 0.37].forEach((dz) => truck.push(add(new CylinderGeometry(0.17, 0.17, 0.1, 14).rotateX(Math.PI / 2), 0x14121c, dx, 0, dz, { delay: 0.42 }))),
  );
  // Rubble already landed in the bed.
  const chunk = (size: number) => new DodecahedronGeometry(size);
  [[-0.55, 0.05], [-0.3, -0.18], [-0.1, 0.12], [-0.45, 0.2]].forEach(([dx, dz], k) => truck.push(add(chunk(0.12 + (k % 2) * 0.04), k % 2 ? STONE : 0x6a7088, dx, 0.36, dz, { delay: 0.5 + k * 0.03 })));
  const lorry = new Group();
  cab.parent?.add(lorry);
  truck.forEach((part) => lorry.add(part));
  lorry.position.set(1.05, G, -0.95);
  lorry.rotation.y = 0.5;
  const bedAt = (dx: number, dz: number): Point => [1.05 + dx * Math.cos(0.5) + dz * Math.sin(0.5), G + 0.5, -0.95 - dx * Math.sin(0.5) + dz * Math.cos(0.5)];

  // Signora Ruocco: one arm sweeping wide over the heap, the broom planted in the other hand.
  const mother = figure(kit, {
    x: -0.2,
    z: 0.2,
    y: G,
    facing: 0.35,
    height: 2.35,
    skin: 0xb07850,
    hair: { style: "long", color: 0x5e5860 },
    face: { mouth: "neutral", brows: "calm" },
    headwear: { kind: "bandana", color: 0x3a5a9a },
    top: { kind: "jacket", color: 0x4a6a94, accent: 0x3a5478 },
    bottom: { kind: "trousers", color: 0x2e3440 },
    shoes: 0x3a2c22,
    gloves: 0xc8b48a,
    arms: [
      [-1.0, 1.45, 0.3],
      [0.42, 1.15, 0.32],
    ],
    legs: "wide",
    delay: 0.8,
  });
  // The broom.
  const grip = mother.hands[1];
  limb(kit, [grip[0] + 0.02, G + 0.22, grip[2] + 0.12], [grip[0] - 0.03, grip[1] + 0.55, grip[2] - 0.08], 0.025, 0.025, 0x8a6a4a, { delay: 1.4 });
  const head = box(0.36, 0.14, 0.1, 0xc8a050, grip[0] + 0.02, G, grip[2] + 0.12, { delay: 1.45, rotation: [0, 0.35, 0] });
  decorate(head, new BoxGeometry(0.34, 0.04, 0.11), 0x8a6a3a, [[0, 0.13, 0]]);

  // The heap at her side, stone by stone; each one flashes and is gone, then drops into the truck.
  const HX = -1.3;
  const HZ = 0.85;
  const heap = Array.from({ length: 12 }, (_, k) => {
    const a = k * 2.4;
    const r = k < 7 ? 0.45 * ((k % 3) + 1) / 3 : k < 11 ? 0.18 : 0;
    const size = 0.15 + ((k * 5) % 3) * 0.04;
    const y = G + (k < 7 ? -0.03 : k < 11 ? 0.14 : 0.3);
    return {
      stone: add(chunk(size), k % 2 ? STONE : 0x6a7088, HX + Math.cos(a) * r, y, HZ + Math.sin(a) * r * 0.8, { delay: 0.6 + k * 0.03, rotation: [k, k * 2, 0] }),
      flash: add(new TorusGeometry(0.2, 0.025, 6, 20), MAGENTA, HX + Math.cos(a) * r, y, HZ + Math.sin(a) * r * 0.8, { delay: 0.7, flat: true, noInk: true, rotation: [0, 0.35, 0] }),
      drop: add(chunk(size), k % 2 ? STONE : 0x6a7088, 0, 0, 0, { delay: 1.6, rotation: [k * 2, k, 0] }),
      land: bedAt(-0.6 + ((k * 3) % 5) * 0.16, -0.2 + ((k * 7) % 4) * 0.12),
    };
  });
  // Magenta ribbons of the sweep, from the heap over her arm.
  const ribbons = [1.45, 1.3].map((radius, k) => {
    const arc = new TorusGeometry(radius, 0.022, 4, 40, 2.45);
    arc.computeBoundingBox();
    return add(arc, k ? CYAN : MAGENTA, -0.15, G + 0.8 + (arc.boundingBox?.min.y ?? 0), -0.05, { delay: 1.7 + k * 0.05, flat: true, noInk: true, rotation: [0, 0.65, 0.35] });
  });

  tick((t) => {
    // A stone every half second: a flash, gone; it falls into the bed and the heap builds again.
    heap.forEach(({ stone, flash, drop, land }, k) => {
      const u = (t / 6 + 1 - k / heap.length) % 1;
      stone.visible = u > 0.25;
      const f = u * 10;
      flash.visible = f < 1;
      flash.children[0].scale.setScalar(0.4 + f);
      const fall = Math.min(1, u * 4.5);
      drop.visible = u < 0.25;
      drop.position.set(land[0], land[1] + (1 - fall * fall) * 1.9, land[2]);
    });
    ribbons.forEach((ribbon, k) => (ribbon.rotation.z = 0.35 + Math.sin(t * 2 + k) * 0.12));
  });

  return { width: 4.9, height: 4.3, lookY: 1.45 };
}
