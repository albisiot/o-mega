import { BackSide, BoxGeometry, CatmullRomCurve3, Color, Group, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type Mesh, type MeshBasicMaterial } from "three";
import { CYAN, MAGENTA, YELLOW, cable, colorOf, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, ring } from "@/lib/diorama-props";

/**
 * Comparsa (P404): on the Guitti's stage, before the red curtain and above the footlights, the
 * plain stagehand in her grey jumpsuit, hair in a low bun, has brushed past the lead actor and
 * is already in a fighting stance in the spotlight: the star in his ruff and doublet keels over
 * backwards while his talent streams out of his chest into her in bright ribbons, and a faint
 * aura shifts round her. The price: a face of her own she never had, and the blank white mask
 * lies at her feet; behind, the sandbag she rigged has come down in a tangle of rope.
 */
export function comparsa(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const VELVET = 0x8a1a40;
  const F = octagonBase(kit, 0x1e1a22);
  const G = floor(kit, F, 0.06, 0x5a4030, 0x3a2a20, 0);
  /** See-through: a part's colour fades, its ink goes. */
  const ghostly = (part: Group, opacity: number) => {
    const material = (part.children[0] as Mesh).material as MeshBasicMaterial;
    material.transparent = true;
    material.opacity = opacity;
    material.depthWrite = false;
    part.children.slice(1).forEach((child) => (child.visible = false));
    return material;
  };

  // The stage boards.
  const boards = add(new BoxGeometry(0.001, 0.001, 0.001), 0x3a2a20, 0, G, 0, { delay: 0.06, flat: true, noInk: true });
  const inner = 2.36 * Math.cos(Math.PI / 8) - 0.03;
  for (let d = -inner + 0.26; d < inner; d += 0.26) {
    const half = Math.min(inner, inner * Math.SQRT2 - Math.abs(d));
    decorate(boards, new BoxGeometry(2 * half, 0.004, 0.014), 0x3a2a20, [[0, 0.002, d]]);
  }

  // The curtain: velvet folds under a valance with a gold fringe.
  for (let k = 0; k < 9; k++) cylinder(0.13, 0.15, 2.75, k % 2 ? VELVET : 0x6e1434, -1.55 + k * 0.23, G, -1.45 + (k % 2) * 0.04, { delay: 0.1 + k * 0.02 }, 10);
  const valance = box(2.2, 0.32, 0.2, VELVET, -0.63, G + 2.6, -1.32, { delay: 0.3 });
  decorate(valance, new BoxGeometry(2.2, 0.05, 0.01), 0xc89a3c, [[0, 0.03, 0.101]]);
  // The fallen sandbag in its tangle of rope.
  const bag = ball(0.17, 0x8a7a5a, -1.4, G, -0.45, { delay: 0.4 });
  decorate(bag, new BoxGeometry(0.06, 0.08, 0.06), 0x5a4a3a, [[0, 0.33, 0]]);
  cable(kit, [[-1.4, G + 0.36, -0.45], [-1.2, G + 0.06, -0.2], [-0.95, G + 0.04, -0.5], [-1.15, G + 0.05, -0.75], [-1.45, G + 0.9, -1.0], [-1.5, G + 2.6, -1.12]], 0.018, 0xc9a46a, 0.45);

  // The footlights along the front of the stage.
  const lights: Group[] = [];
  for (let k = 0; k < 6; k++) {
    const x = -1.35 + k * 0.5;
    const z = 1.72 - Math.abs(x - 0.1) * 0.12;
    box(0.22, 0.08, 0.14, 0x23222b, x, G, z, { delay: 0.3 + k * 0.03 });
    box(0.22, 0.12, 0.03, 0x23222b, x, G + 0.08, z + 0.06, { delay: 0.32 + k * 0.03 });
    lights.push(add(new SphereGeometry(0.07, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), YELLOW, x, G + 0.08, z - 0.01, { delay: 0.34 + k * 0.03, flat: true }));
  }

  // The lead actor, keeling over backwards: built standing, then tipped as one.
  const actor = figure(kit, {
    x: -0.75,
    z: -0.05,
    y: G,
    facing: 0.9,
    height: 2.45,
    skin: 0xd8a888,
    hair: { style: "curly", color: 0x2a1e1c },
    face: { mouth: "open", brows: "worried", beard: "full", beardColor: 0x2a1e1c },
    top: { kind: "jacket", color: 0x3a2a50, accent: 0xc89a3c },
    bottom: { kind: "trousers", color: 0x2a2238 },
    shoes: 0x1e1a22,
    arms: [
      [-0.75, 1.0, -0.1],
      [0.55, 1.3, 0.4],
    ],
    delay: 0.6,
  });
  const ruffAt = actor.at(0, 1.82, 0.02);
  const ruff = add(new TorusGeometry(0.16, 0.06, 8, 18).rotateX(Math.PI / 2), 0xf0ece0, ruffAt[0], ruffAt[1] - 0.06, ruffAt[2], { delay: 0.95 });
  // It tips over his right foot, the left one lifting off the boards.
  const fall = new Group();
  const pivot = new Vector3(...actor.at(-0.17, 0, 0.03));
  fall.position.copy(pivot);
  ruff.parent?.add(fall);
  [...actor.parts, ruff].forEach((part) => {
    part.position.sub(pivot);
    fall.add(part);
  });
  fall.rotation.set(-0.12, 0, 0.42);
  const tipped = (p: Point) => new Vector3(...p).sub(pivot).applyEuler(fall.rotation).add(pivot);

  // Comparsa in the spotlight, in her fighting stance.
  ghostly(cylinder(0.65, 0.65, 0.01, 0xfff0b0, 0.4, G + 0.003, 0.45, { delay: 0.5, flat: true }, 24), 0.35);
  const her = figure(kit, {
    x: 0.4,
    z: 0.45,
    y: G,
    facing: 0.25,
    height: 2.35,
    skin: 0xd8b49a,
    hair: { style: "bun", color: 0x7a5a42 },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "jacket", color: 0x5e6672, accent: 0x464e5a },
    bottom: { kind: "trousers", color: 0x5e6672 },
    shoes: 0x1e1e24,
    belt: 0x464e5a,
    arms: [
      [-0.3, 1.55, 0.5],
      [0.62, 1.5, 0.72],
    ],
    legs: "wide",
    delay: 0.9,
  });
  const aura = ghostly(add(new SphereGeometry(1, 20, 14).scale(0.72, 1.4, 0.6), 0xc070ff, 0.4, G + 0.05, 0.45, { delay: 1.4, flat: true }), 0.16);
  aura.side = BackSide;
  const glow = ring(kit, [0.4, G + 0.02, 0.45], 0.6, MAGENTA, 1.4);

  // The blank mask at her feet.
  const mask = add(new SphereGeometry(0.17, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.85, 0.45, 1.15), 0xf4f0e6, 1.0, G + 0.02, 1.05, { delay: 1.2, rotation: [-0.9, 0.35, 0] });
  decorate(mask, new SphereGeometry(0.03, 8, 6).scale(1.3, 0.5, 0.8), 0x14121c, [
    [-0.055, 0.07, 0.06],
    [0.055, 0.07, 0.06],
  ]);

  // The talent: ribbons of light from his chest onto her, beads streaming along them.
  const chest = tipped(actor.at(0, 1.5, 0.2));
  const targets = [her.at(-0.15, 1.45, 0.22), her.at(0.05, 1.75, 0.15), her.at(0, 2.1, 0.1)].map((p) => new Vector3(...p));
  const curves = targets.map((end, k) => {
    const mid = chest.clone().lerp(end, 0.5).add(new Vector3(0, 0.3 + k * 0.18, 0.25 - k * 0.15));
    return new CatmullRomCurve3([chest.clone().add(new Vector3(0, k * 0.05, 0)), mid, end]);
  });
  curves.forEach((curve, k) => {
    const start = curve.points[0];
    const tube = new TubeGeometry(curve, 30, 0.022, 5).translate(-start.x, -start.y, -start.z);
    tube.computeBoundingBox();
    add(tube, k === 1 ? CYAN : MAGENTA, start.x, start.y + (tube.boundingBox?.min.y ?? 0), start.z, { delay: 1.5 + k * 0.05, flat: true, noInk: true });
  });
  const beads = Array.from({ length: 9 }, (_, k) => ball(0.05, k % 3 ? YELLOW : 0xffffff, 0, 0, 0, { delay: 1.6 + k * 0.02, flat: true, noInk: true }));

  const tints = [new Color(MAGENTA), new Color(0x9b5cff), new Color(CYAN)];
  const point = new Vector3();
  tick((t) => {
    beads.forEach((bead, k) => {
      curves[k % 3].getPointAt((t * 0.35 + k / 9) % 1, point);
      bead.position.set(point.x, point.y - 0.05, point.z);
    });
    const phase = (t * 0.5) % 3;
    const i = Math.floor(phase);
    colorOf(glow).lerpColors(tints[i], tints[(i + 1) % 3], phase - i);
    aura.color.lerpColors(tints[(i + 1) % 3], tints[(i + 2) % 3], phase - i);
    lights.forEach((light, k) => (light.visible = Math.floor(t * 6 + k * 5) % 17 !== 3));
    fall.rotation.z = 0.42 + Math.sin(t * 1.3) * 0.03;
  });

  return { width: 4.9, height: 4.4, lookY: 1.45 };
}
