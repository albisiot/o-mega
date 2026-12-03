import { BoxGeometry, Color, CylinderGeometry, Euler, Group, SphereGeometry, TorusGeometry, Vector3, type Mesh, type MeshBasicMaterial } from "three";
import { CYAN, YELLOW, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, rubble, skyline } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot` (in their parent's frame), to tilt them as one. */
function rig(parts: Group[], pivot: Point): Group {
  const group = new Group();
  group.position.set(...pivot);
  parts[0].parent?.add(group);
  for (const part of parts) {
    part.position.sub(group.position);
    group.add(part);
  }
  return group;
}

/**
 * Spiraglio (P374): in a collapsed block the Nucleo's rescuer dives head first through a fallen
 * concrete slab, half of her already out on this side in her red-and-white suit, her legs still in
 * the wall and faint, cyan ripples spreading on the concrete round her waist; her gloved hand
 * reaches for a man buried to the chest in rubble, his own hand up. What she was holding fell
 * through her: her helmet lies on the rubble below.
 */
export function spiraglio(kit: Kit): Framing {
  const { add, box, ball, decorate, tick } = kit;
  const CONCRETE = 0x7a8296;
  const RED = 0xd8283a;
  const WHITE = 0xf2efe8;
  const REBAR = 0x8a4a2a;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x34323e, 0x24222c, 0.5);
  skyline(kit, -2.05, G, 0.1, [0x2a2f4a, 0x3a2a4a, 0x22344a], -1.3, 1.3);

  // The fallen slab, leaning back and turned to face front left, rebar bristling from its top.
  const TILT = -0.3;
  const YAW = -0.55;
  const [SX, SZ] = [0.4, -0.55];
  const slabTurn = new Euler(TILT, YAW, 0, "YXZ");
  const onSlab = (x: number, h: number, d: number): Point => {
    const p = new Vector3(x, h, d).applyEuler(slabTurn);
    return [SX + p.x, G + p.y, SZ + p.z];
  };
  const slab = box(2.3, 2.05, 0.24, CONCRETE, SX, G, SZ, { delay: 0.2, ink: 1.02 });
  slab.rotation.copy(slabTurn);
  decorate(slab, new BoxGeometry(0.5, 0.012, 0.01), 0x4a5064, [
    [-0.6, 0.6, 0.125, 0.3],
    [0.7, 1.3, 0.125, -0.5],
    [0.45, 0.4, 0.125, 0.8],
  ]);
  [-0.8, -0.35, 0.2, 0.75].forEach((x, k) => {
    const from = onSlab(x, 2.0, 0);
    const bend: Point = [from[0] + (k % 2 ? 0.12 : -0.1), from[1] + 0.35, from[2] - 0.05];
    limb(kit, from, bend, 0.022, 0.02, REBAR, { delay: 0.35 + k * 0.03 });
    limb(kit, bend, [bend[0] + (k % 2 ? 0.2 : -0.15), bend[1] + 0.05, bend[2] + 0.12], 0.02, 0.018, REBAR, { delay: 0.4 + k * 0.03 });
  });
  rubble(kit, 1.55, 0.35, G, 0.3, 7, 0.45, 0x5d6680);
  rubble(kit, -0.9, -1.0, G, 0.32, 6, 0.4, 0x5d6680);
  box(0.9, 0.18, 0.3, CONCRETE, 1.2, G, 1.15, { delay: 0.4, rotation: [0, -0.4, 0.12] });

  // Spiraglio, built upright facing +z with her hips in the slab, then tipped into a dive out of it.
  const u = 2.35 / 2.4;
  const hips = onSlab(0.05, 1.3, 0);
  const rescuer = figure(kit, {
    x: hips[0],
    z: hips[2],
    y: hips[1] - 1.08 * u,
    height: 2.35,
    build: "slim",
    skin: 0x6a4030,
    hair: { style: "short", color: 0x1a1414 },
    face: { mouth: "neutral", brows: "calm" },
    top: { kind: "jacket", color: RED, accent: WHITE },
    bottom: { kind: "trousers", color: RED },
    shoes: 0x23222b,
    gloves: 0x23222b,
    arms: [[-0.25, 2.3, 0.8], [0.45, 2.25, -0.1]],
    delay: 1,
  });
  decorate(rescuer.parts[7], new CylinderGeometry(0.27, 0.27, 0.06, 18).scale(1, 1, 0.72), WHITE, [[0, 0.22, 0]]);
  decorate(rescuer.parts[7], new CylinderGeometry(0.285, 0.285, 0.06, 18).scale(1, 1, 0.72), WHITE, [[0, 0.46, 0]]);
  decorate(rescuer.parts[7], new BoxGeometry(0.05, 0.7, 0.02), 0x23222b, [
    [-0.13, 0.36, 0.19],
    [0.13, 0.36, 0.19],
  ]);
  const PITCH = 1.4;
  const dive = rig(rescuer.parts, hips);
  dive.rotation.order = "YXZ";
  dive.rotation.set(PITCH, YAW, 0);
  const neck = rescuer.at(0, 1.6 * u, 0);
  const head = rescuer.parts.indexOf(rescuer.headPart);
  rig(rescuer.parts.slice(head - 1), [neck[0] - hips[0], neck[1] - hips[1], neck[2] - hips[2]]).rotation.x = -0.9;
  // What is still in the concrete is faint and cyan.
  rescuer.parts.slice(0, 7).forEach((part) => {
    const material = (part.children[0] as Mesh).material as MeshBasicMaterial;
    material.color.lerp(new Color(CYAN), 0.55);
    material.transparent = true;
    material.opacity = 0.5;
    part.children[1].visible = false;
  });
  const reach = (p: Point) => new Vector3(...p).sub(new Vector3(...hips)).applyEuler(new Euler(PITCH, YAW, 0, "YXZ")).add(new Vector3(...hips));
  const hand = reach(rescuer.hands[0]);

  // Ripples spreading on both faces of the slab round her waist.
  const ripples = [0.16, -0.16, 0.16].map((d, k) => {
    const at = onSlab(0.05, 1.3, d);
    const ring = add(new TorusGeometry(0.42, 0.02, 6, 32).rotateX(TILT).rotateY(YAW), CYAN, at[0], at[1], at[2], { delay: 1.5 + k * 0.05, flat: true, noInk: true });
    ring.children[0].position.y = -0.42;
    return rig([ring], at);
  });

  // The man buried to the chest under her, one hand up to hers; the mound of rubble round him.
  const [VX, VZ] = [hand.x + 0.32, hand.z + 0.38];
  const victim = figure(kit, {
    x: VX,
    z: VZ,
    y: G - 1.15,
    facing: 0.2,
    height: 2.3,
    skin: 0xd8a888,
    hair: { style: "curly", color: 0x3a2a22 },
    face: { mouth: "open", brows: "worried", beard: "stubble" },
    top: { kind: "shirt", color: 0x4a6a5a },
    arms: [[-0.2, 2.3, -0.35], [0.5, 1.35, 0.4]],
    delay: 0.7,
  });
  victim.parts.forEach((part) => (part.visible = part.position.y > G - 0.4));
  add(new SphereGeometry(0.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 0.8), 0x5d6680, VX, G, VZ, { delay: 0.6 });
  rubble(kit, VX, VZ + 0.1, G + 0.18, 0.65, 5, 0.45, 0x7a8296);

  // Her helmet, dropped straight through her, on the rubble under her.
  const drop = onSlab(0.55, 0, 0.5);
  const helmet = add(new SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), RED, drop[0], G + 0.01, drop[2], { delay: 1.4, rotation: [0.3, 0, 0.5] });
  decorate(helmet, new TorusGeometry(0.16, 0.02, 6, 20).rotateX(Math.PI / 2), WHITE, [[0, 0.02, 0]]);
  decorate(helmet, new BoxGeometry(0.06, 0.05, 0.03), YELLOW, [[0, 0.1, 0.15]]);
  const glints = [0, 1, 2].map((k) => ball(0.025, CYAN, hand.x + 0.1 * k - 0.1, hand.y + 0.05, hand.z, { delay: 1.6, flat: true, noInk: true }));

  tick((t) => {
    // The ripples spread and start again; specks of light drift off her reaching hand.
    ripples.forEach((ring, k) => {
      const s = (t * 0.6 + k * 0.33) % 1;
      ring.scale.setScalar(0.7 + s * 1.1);
      ring.visible = s < 0.9;
    });
    glints.forEach((glint, k) => (glint.position.y = hand.y + 0.05 + ((t * 0.5 + k * 0.33) % 1) * 0.4));
  });

  return { width: 4.9, height: 4.4, lookY: 1.4 };
}
