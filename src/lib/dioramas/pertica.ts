import { BoxGeometry, CylinderGeometry, DodecahedronGeometry, Group, type Mesh } from "three";
import { MAGENTA, YELLOW, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, rubble } from "@/lib/diorama-props";

/**
 * Pertica (P401): the dock worker of the Nucleo grown to the size of the disaster, a giant in
 * orange hi-vis overalls with silver bands over a navy shirt, shaved head and a thick black
 * beard, stands astride a tram on its rails and lifts a bus off the collapsed overpass in one
 * hand, chunks of concrete dropping from under it, while the tram's lights blink between his
 * boots. The price: neither delicate nor clever, his other boot has flattened a parked car.
 */
export function pertica(kit: Kit): Framing {
  const { add, box, decorate, tick, motes } = kit;
  const ORANGE_VIS = 0xff7a1a;
  const SILVER = 0xdfe4ee;
  const NAVY = 0x23304a;
  const CONCRETE = 0x6a7088;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x2c3040, 0x20232f, 0.5);

  // The collapsed overpass at the back: pillars, the deck snapped, rebar, rubble.
  const OX = 1.15;
  const OZ = -1.2;
  [-0.55, 0.55].forEach((dx, k) => box(0.26, 1.3, 0.26, CONCRETE, OX + dx * 0.9, G, OZ + dx * 0.45, { delay: 0.1 + k * 0.03, rotation: [0, -0.45, 0] }));
  const deck = box(1.5, 0.18, 0.62, 0x7a8098, OX - 0.1, G + 1.3, OZ, { delay: 0.18, rotation: [0, -0.45, 0] });
  decorate(deck, new BoxGeometry(1.5, 0.05, 0.64), 0x4a5068, [[0, 0.04, 0]]);
  const snapped = box(0.9, 0.16, 0.6, 0x7a8098, OX - 0.95, G, OZ - 0.35, { delay: 0.22, rotation: [0, -0.45, -0.95] });
  decorate(snapped, new BoxGeometry(0.02, 0.3, 0.02), 0x3a3040, [[0.42, 0.2, -0.15], [0.42, 0.22, 0.05], [0.42, 0.18, 0.2]]);
  rubble(kit, OX - 0.9, OZ + 0.35, G, 0.3, 7, 0.45, 0x5a6078);
  motes(10, 0x9aa0b4, 0.03, [OX - 1.1, G, OZ - 0.2], [OX + 0.2, G + 1.8, OZ + 0.5], 0.8);

  // Pertica, astride the tracks.
  const facing = 0.35;
  const H = 3.7;
  const u = H / 2.4;
  const giant = figure(kit, {
    x: -0.15,
    z: 0.05,
    y: G,
    facing,
    height: H,
    build: "broad",
    skin: 0x8a5a3c,
    hair: { style: "bald", color: 0x14121c },
    face: { mouth: "frown", brows: "angry", beard: "full", beardColor: 0x14121c },
    top: { kind: "shirt", color: NAVY },
    bottom: { kind: "trousers", color: ORANGE_VIS },
    shoes: 0x23222b,
    arms: [
      [-1.0, 2.1, 0.45],
      [0.95, 3.55, 0.15],
    ],
    legs: "wide",
    delay: 0.7,
  });
  const at = giant.at;
  const o = (delay: number, tilt = 0) => ({ delay, rotation: [tilt, facing, 0] as Point });
  // The overalls: the bib over the shirt, straps, silver bands on the bib and the shins.
  const waist = 1.08 * u;
  const bib = add(new CylinderGeometry(0.62 * u * 0.72, 0.36 * u * 1.04, 0.48 * u, 18).scale(1, 1, 0.76), ORANGE_VIS, ...at(0, waist - 0.05 * u, 0), o(1.0));
  decorate(bib, new BoxGeometry(0.66 * u, 0.06 * u, 0.02), SILVER, [[0, 0.24 * u, 0.32 * u]]);
  box(0.4 * u, 0.2 * u, 0.04, ORANGE_VIS, ...at(0, waist + 0.4 * u, 0.31 * u), o(1.04, -0.12));
  [-1, 1].forEach((s) => box(0.07 * u, 0.26 * u, 0.04, ORANGE_VIS, ...at(s * 0.17 * u, waist + 0.4 * u, 0.32 * u), o(1.06, -0.12)));
  [1, 4].forEach((i) => {
    const shin = giant.parts[i];
    const length = (shin.children[0] as Mesh).geometry.boundingBox?.max.y ?? 0.7;
    decorate(shin, new CylinderGeometry(0.165 * u, 0.165 * u, 0.07 * u, 14), SILVER, [
      [0, length * 0.35, 0],
      [0, length * 0.6, 0],
    ]);
  });

  // The tram between his boots, on its rails.
  const tram = new Group();
  const along = (z: number): Point => [-0.15 + Math.sin(facing) * z, G, 0.05 + Math.cos(facing) * z];
  const [rx, , rz] = along(0);
  [-0.16, 0.16].forEach((dx, k) => box(0.04, 0.03, 3.0, 0x8a8f9c, rx + dx * Math.cos(facing), G, rz - dx * Math.sin(facing), o(0.2 + k * 0.02)));
  const car: Group[] = [];
  const body = box(0.4, 0.44, 1.4, 0xd8dce6, 0, 0.08, 0, { delay: 0.4 });
  decorate(body, new BoxGeometry(0.41, 0.12, 1.41), 0x2f6f9a, [[0, 0.1, 0]]);
  decorate(body, new BoxGeometry(0.41, 0.13, 1.2), 0x16303e, [[0, 0.3, 0]]);
  decorate(body, new BoxGeometry(0.3, 0.16, 0.02), 0x16303e, [[0, 0.3, 0.7], [0, 0.3, -0.7]]);
  const lights = [0.7, -0.7].map((z, k) => box(0.08, 0.06, 0.03, k ? MAGENTA : YELLOW, k ? 0.12 : -0.12, 0.16, z + (k ? -0.01 : 0.01), { delay: 0.45, flat: true, noInk: true }));
  car.push(body, ...lights, box(0.3, 0.04, 0.5, 0x3a3e4a, 0, 0.52, 0, { delay: 0.48 }));
  car.push(...zigzag(kit, [[0, 0.56, -0.1], [0, 0.78, 0.1], [0, 0.94, -0.05]], 0.025, 0x3a3e4a, 0.5));
  body.parent?.add(tram);
  car.forEach((part) => tram.add(part));
  tram.position.set(...along(0.35));
  tram.rotation.y = facing;

  // The parked car flattened under his right boot.
  const foot = at(-0.34 * u, 0, 0.1);
  const flat = box(0.74, 0.11, 0.4, 0x8a2a3a, foot[0] - 0.05, G, foot[2] + 0.05, { delay: 0.3, rotation: [0, facing + 0.5, 0.05] });
  decorate(flat, new BoxGeometry(0.4, 0.04, 0.41), 0x16303e, [[0, 0.09, 0]]);
  add(new CylinderGeometry(0.11, 0.11, 0.06, 12), 0x23222b, foot[0] - 0.55, G, foot[2] + 0.35, { delay: 0.34 });
  add(new CylinderGeometry(0.11, 0.11, 0.06, 12).rotateX(1.2), 0x23222b, foot[0] + 0.35, G, foot[2] - 0.2, { delay: 0.36 });

  // The bus on his raised hand, chunks of the overpass dropping from it.
  const [, lift] = giant.hands;
  const bus = box(1.15, 0.38, 0.4, 0x2f6f9a, lift[0] - 0.1, lift[1] + 0.05, lift[2] - 0.05, { delay: 1.5, rotation: [0.1, facing - 0.5, 0.18] });
  decorate(bus, new BoxGeometry(1.16, 0.12, 0.41), 0x16303e, [[0, 0.24, 0]]);
  decorate(bus, new BoxGeometry(1.16, 0.04, 0.41), SILVER, [[0, 0.1, 0]]);
  decorate(bus, new BoxGeometry(0.02, 0.06, 0.08), YELLOW, [[0.58, 0.1, 0.12], [0.58, 0.1, -0.12]]);
  const chunks = [0, 1, 2, 3].map((k) => add(new DodecahedronGeometry(0.06 + (k % 2) * 0.03), CONCRETE, 0, 0, 0, { delay: 1.7, rotation: [k, k * 2, 0] }));
  const busRest = bus.rotation.z;

  tick((t) => {
    // The bus rocks on his palm; concrete drops off it; the tram's lights blink.
    bus.rotation.z = busRest + Math.sin(t * 1.2) * 0.05;
    chunks.forEach((chunk, k) => {
      const v = (t * 0.6 + k * 0.25) % 1;
      chunk.position.set(lift[0] - 0.4 + k * 0.22, lift[1] - v * v * (lift[1] - G), lift[2] - 0.1 + (k % 2) * 0.15);
      chunk.rotation.x = k + v * 8;
    });
    lights.forEach((light, k) => (light.visible = t === 0 || Math.floor(t * 2 + k) % 2 === 0));
  });

  return { width: 4.9, height: 4.8, lookY: 1.95 };
}
