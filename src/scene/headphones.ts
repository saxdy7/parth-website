import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PMREMGenerator,
  Scene, ShaderMaterial, SphereGeometry, type Texture, TorusGeometry, Vector2, type WebGLRenderer,
} from "three";

// The headphones are built here in code, so there is no model file to load.
// Units: the ears are at x = -1 and x = 1, up is y, the face looks along z.

type Point = [number, number];

/** Moves a flat, rounded strip along a path in the x/y plane. */
function strip(path: Point[], width: (t: number) => number, thickness: number): BufferGeometry {
  const corners = 20;
  const positions: number[] = [];
  const index: number[] = [];
  path.forEach(([x, y], i) => {
    const [ax, ay] = path[Math.max(0, i - 1)];
    const [bx, by] = path[Math.min(path.length - 1, i + 1)];
    const length = Math.hypot(bx - ax, by - ay);
    const nx = (by - ay) / length;
    const ny = -(bx - ax) / length;
    const w = width(i / (path.length - 1)) / 2;
    for (let c = 0; c < corners; c++) {
      const angle = (c / corners) * Math.PI * 2;
      const round = (value: number) => Math.sign(value) * Math.pow(Math.abs(value), 0.45);
      const out = (round(Math.cos(angle)) * thickness) / 2;
      positions.push(x + nx * out, y + ny * out, round(Math.sin(angle)) * w);
      if (i < path.length - 1) {
        const a = i * corners + c;
        const b = i * corners + ((c + 1) % corners);
        index.push(a, a + corners, b, b, a + corners, b + corners);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A photo studio in miniature: soft boxes that show up as reflections. */
function studio(renderer: WebGLRenderer, accent: Color): Texture {
  const room = new Scene();
  const box = new BoxGeometry();
  const add = (color: Color | number, power: number, position: [number, number, number], scale: [number, number, number]) => {
    const material = new MeshBasicMaterial({ color });
    material.color.multiplyScalar(power);
    const mesh = new Mesh(box, material);
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  const walls = new Mesh(new SphereGeometry(20), new MeshBasicMaterial({ color: 0x33373a, side: BackSide }));
  room.add(walls);
  add(0xffffff, 9, [-7, 7, 5], [5, 7, 0.1]);
  add(0xffffff, 5, [8, 3, 5], [1.6, 9, 0.1]);
  add(0xffffff, 3, [0, 11, -2], [9, 4, 0.1]);
  add(accent, 5, [-9, -3, 2], [3, 6, 0.1]);
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.02);
  generator.dispose();
  room.traverse((item) => {
    if (item instanceof Mesh) (item.material as MeshBasicMaterial).dispose();
  });
  box.dispose();
  walls.geometry.dispose();
  return texture;
}

const ghostVertex = /* glsl */ `
  varying vec3 vNormal2;
  varying vec3 vLocal;
  varying float vHeight;
  void main() {
    vNormal2 = normalize(normalMatrix * normal);
    vLocal = position;
    vHeight = (modelMatrix * vec4(position, 1.0)).y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
/** Only the outline, plus a bright band that travels down like a scanner. */
const ghostFragment = /* glsl */ `
  uniform float uScan;     // world height of the band
  uniform float uSize;
  varying vec3 vNormal2;
  varying float vHeight;
  void main() {
    float edge = pow(1.0 - abs(normalize(vNormal2).z), 2.6);
    float d = (vHeight - uScan) / uSize;
    float band = exp(-d * d * 2.2);
    gl_FragColor = vec4(vec3(1.0), edge * (0.3 + band * 1.1));
  }
`;

export type HeadphonesFit = {
  /** Height of the band above the ears, in half head widths. Higher for hats and big hair. */
  band: number;
  /** Shape of the hidden head that covers the far side: width, height, depth. */
  head: [number, number, number];
};

export function createHeadphones(renderer: WebGLRenderer, fit: HeadphonesFit, colors: { accent: string; shell: string }) {
  const accent = new Color(colors.accent);
  const environment = studio(renderer, accent);
  const shell = new MeshPhysicalMaterial({ color: colors.shell, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMap: environment, envMapIntensity: 0.85, side: DoubleSide });
  const metal = new MeshStandardMaterial({ color: 0xc9cdd0, roughness: 0.22, metalness: 1, envMap: environment, envMapIntensity: 1.1 });
  const pad = new MeshStandardMaterial({ color: 0x17191b, roughness: 0.82, metalness: 0, envMap: environment, envMapIntensity: 0.7, side: DoubleSide });
  const ring = new MeshPhysicalMaterial({ color: accent, roughness: 0.38, clearcoat: 1, envMap: environment, envMapIntensity: 0.9 });
  const materials = [shell, metal, pad, ring];

  const group = new Group();
  const add = (geometry: BufferGeometry, material: MeshStandardMaterial, parent: Group = group) => {
    const mesh = new Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };

  // ---- band: a slightly squared arch
  const arch = (out: number, from: number, to: number): Point[] =>
    Array.from({ length: 73 }, (_, i) => {
      const t = from + ((to - from) * i) / 72;
      const square = (value: number) => Math.sign(value) * Math.pow(Math.abs(value), 0.86);
      return [-square(Math.cos(t)) * (1.04 + out), 0.42 + square(Math.sin(t)) * (fit.band - 0.42 + out)];
    });
  const swell = (t: number) => Math.sin(t * Math.PI);
  add(strip(arch(0.05, 0.32, Math.PI - 0.32), (t) => 0.3 + swell(t) * 0.16, 0.085), shell);
  add(strip(arch(-0.045, 0.62, Math.PI - 0.62), (t) => 0.27 + swell(t) * 0.13, 0.12), pad);
  add(strip(arch(0.02, 0, Math.PI), () => 0.13, 0.05), metal);

  // ---- cups
  const turn = (points: Point[]) => {
    const geometry = new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 72);
    geometry.rotateZ(-Math.PI / 2);
    return geometry;
  };
  for (const side of [-1, 1]) {
    const cup = new Group();
    // Outer half: soft edge, a recessed ring and a flat cap.
    add(turn([[0.47, 0], [0.505, 0.05], [0.5, 0.15], [0.455, 0.235], [0.39, 0.265], [0.375, 0.262]]), shell, cup);
    add(turn([[0.375, 0.262], [0.366, 0.235], [0.3, 0.235], [0.292, 0.262]]), ring, cup);
    add(turn([[0.292, 0.262], [0.26, 0.285], [0.13, 0.298], [0.0001, 0.3]]), shell, cup);
    const cushion = add(new TorusGeometry(0.36, 0.135, 28, 72), pad, cup);
    cushion.rotation.y = Math.PI / 2;
    cushion.position.x = -0.06;
    cushion.scale.z = 0.95;
    // The fork that holds the cup.
    const fork = add(new TorusGeometry(0.555, 0.036, 14, 48, Math.PI), metal, cup);
    fork.rotation.y = Math.PI / 2;
    fork.position.x = 0.1;
    const joint = turn([[0.0001, 0.06], [0.06, 0.05], [0.075, 0], [0.075, -0.08]]);
    for (const end of [-1, 1]) {
      const cap = add(joint, metal, cup);
      cap.rotation.y = (-end * Math.PI) / 2;
      cap.position.set(0.1, 0, end * 0.555);
    }
    cup.scale.set(side, 1.16, 1);
    cup.position.set(side * 0.98, 0, 0);
    cup.rotation.z = side * 0.07;
    group.add(cup);
  }

  // ---- a head nobody sees: it hides what is behind it
  const mask = new MeshBasicMaterial({ colorWrite: false });
  const head = new Mesh(new SphereGeometry(1, 48, 32), mask);
  head.scale.set(...fit.head);
  head.position.y = fit.band - fit.head[1] - 0.06;
  head.renderOrder = -1;

  const ghost = new ShaderMaterial({
    vertexShader: ghostVertex, fragmentShader: ghostFragment, transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { uScan: { value: 2 }, uSize: { value: 0.1 } },
  });

  const rig = new Group();
  rig.add(group, head);

  const parts: [Mesh, Mesh["material"]][] = [];
  group.traverse((item) => {
    if (item instanceof Mesh) parts.push([item, item.material]);
  });

  return {
    rig,
    ghost,
    /** The hidden head. Without it the far side can be seen. */
    head,
    /** Switches between the outline and the real thing. */
    show(outline: boolean) {
      for (const [mesh, material] of parts) mesh.material = outline ? ghost : material;
    },
    dispose() {
      rig.traverse((item) => {
        if (item instanceof Mesh) item.geometry.dispose();
      });
      materials.forEach((material) => material.dispose());
      mask.dispose();
      ghost.dispose();
      environment.dispose();
    },
  };
}
