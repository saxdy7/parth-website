import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Group, MathUtils, Mesh, OrthographicCamera, PerspectiveCamera, Scene, ShaderMaterial, Vector2, Vector3,
} from "three";
import type { Site, Theme } from "@/content";
import { cutout } from "./cutout";
import { createHeadphones } from "./headphones";
import { Portrait } from "./portrait";
import { createRenderer } from "./stage";

// The 3D on /work. Two things share one transparent canvas over the page:
//
//   the headphones   start on [data-object="start"], turn while you scroll and land on [data-object="land"]
//   the sound        a closed line in [data-object="sound"], as high as the showreel is loud

type Options = {
  canvas: HTMLCanvasElement;
  site: Site;
  theme: Theme;
  /** Loudness over time, 0 to 1. */
  peaks: number[];
  reducedMotion: boolean;
  onReady: () => void;
};

/** A ribbon that always faces the camera, so the line has the same width everywhere. */
const ribbonVertex = /* glsl */ `
  attribute vec3 aNext;
  attribute float aSide;
  attribute float aAlong;
  uniform float uWidth;
  uniform vec2 uSize;
  varying float vSide;
  varying float vAlong;
  void main() {
    vec4 here = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    vec4 next = projectionMatrix * modelViewMatrix * vec4(aNext, 1.0);
    vec2 way = (next.xy / next.w - here.xy / here.w) * uSize;
    vec2 out_ = normalize(vec2(-way.y, way.x) + 1e-5);
    here.xy += out_ * aSide * uWidth / uSize * here.w * 2.0;
    vSide = aSide;
    vAlong = aAlong;
    gl_Position = here;
  }
`;
const ribbonFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uDrawn;    // how much of the line is there, 0 to 1
  uniform float uPlay;     // where the playhead is
  uniform vec3 uHead;
  uniform float uPower;
  varying float vSide;
  varying float vAlong;
  void main() {
    if (vAlong > uDrawn) discard;
    float d = abs(vSide);
    float away = min(abs(vAlong - uPlay), 1.0 - abs(vAlong - uPlay));
    vec3 color = mix(uHead, uColor, smoothstep(0.018, 0.022, away));
    gl_FragColor = vec4(color, (1.0 - smoothstep(0.6, 1.0, d)) * uPower);
    #include <colorspace_fragment>
  }
`;
const wallVertex = /* glsl */ `
  attribute float aAlong;
  varying float vAlong;
  void main() {
    vAlong = aAlong;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const wallFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uDrawn;
  varying float vAlong;
  void main() {
    if (vAlong > uDrawn) discard;
    gl_FragColor = vec4(uColor, 0.2);
    #include <colorspace_fragment>
  }
`;

function ribbon(points: Vector3[]): BufferGeometry {
  const positions: number[] = [];
  const nexts: number[] = [];
  const sides: number[] = [];
  const alongs: number[] = [];
  const index: number[] = [];
  const count = points.length;
  for (let i = 0; i <= count; i++) {
    const here = points[i % count];
    const next = points[(i + 1) % count];
    for (const side of [-1, 1]) {
      positions.push(here.x, here.y, here.z);
      nexts.push(next.x, next.y, next.z);
      sides.push(side);
      alongs.push(i / count);
    }
    if (i < count) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("aNext", new BufferAttribute(new Float32Array(nexts), 3));
  geometry.setAttribute("aSide", new BufferAttribute(new Float32Array(sides), 1));
  geometry.setAttribute("aAlong", new BufferAttribute(new Float32Array(alongs), 1));
  geometry.setIndex(index);
  return geometry;
}

function wall(bottom: Vector3[], top: Vector3[]): BufferGeometry {
  const positions: number[] = [];
  const alongs: number[] = [];
  const index: number[] = [];
  const count = bottom.length;
  for (let i = 0; i <= count; i++) {
    for (const line of [bottom, top]) {
      const point = line[i % count];
      positions.push(point.x, point.y, point.z);
      alongs.push(i / count);
    }
    if (i < count) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("aAlong", new BufferAttribute(new Float32Array(alongs), 1));
  geometry.setIndex(index);
  return geometry;
}

export function startObjects({ canvas, site, theme, peaks, reducedMotion, onReady }: Options) {
  const renderer = createRenderer(canvas, true);
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const accent = new Color(theme.colors.accent);
  const find = (name: string) => document.querySelector<HTMLElement>(`[data-object="${name}"]`);

  // ---- headphones, measured in pixels
  const phones = createHeadphones(renderer, { band: 1.62, head: [1, 1, 1] }, { accent: theme.colors.accent, shell: theme.colors.paper });
  phones.head.visible = false;
  phones.rig.children[0].position.y = -0.52;
  const pose = new Group();
  pose.add(phones.rig);
  const phoneScene = new Scene();
  phoneScene.add(pose);
  const flat = new OrthographicCamera(0, 1, 1, 0, -4000, 4000);

  // ---- the line: a closed course, seen from above and in front
  const course = new CatmullRomCurve3(
    ([[-4.6, 0.5], [-3.4, -1.55], [-1.3, -1.7], [0.2, -0.75], [1.7, -1.6], [3.9, -1.75], [4.9, -0.4], [3.7, 1.05], [1.5, 0.55], [-0.4, 1.5], [-2.7, 1.75]] as const).map(([x, z]) => new Vector3(x, 0, z)),
    true, "catmullrom", 0.6,
  );
  const amount = peaks.length * 4;
  const spots = course.getSpacedPoints(amount).slice(0, amount);
  // Every height is the average of its neighbours, so the line runs in curves and not in teeth.
  const heightAt = (i: number) => {
    const at = (i / amount) * peaks.length;
    let sum = 0;
    let weights = 0;
    for (let k = -7; k <= 7; k++) {
      const near = Math.round(at) + k;
      const weight = Math.exp(-Math.pow((near - at) / 2.4, 2));
      sum += peaks[(near + peaks.length) % peaks.length] * weight;
      weights += weight;
    }
    return 0.12 + 2.1 * (sum / weights);
  };
  const top = spots.map((spot, i) => spot.clone().setY(heightAt(i)));
  const line = () => new ShaderMaterial({
    vertexShader: ribbonVertex, fragmentShader: ribbonFragment, transparent: true, depthWrite: false, depthTest: false, side: DoubleSide,
    uniforms: { uColor: { value: accent }, uHead: { value: new Color(theme.colors.text) }, uDrawn: { value: 0 }, uPlay: { value: 0 }, uPower: { value: 1 }, uWidth: { value: 3 }, uSize: { value: new Vector2(1, 1) } },
  });
  const upper = new Mesh(ribbon(top), line());
  const lower = new Mesh(ribbon(spots), line());
  lower.material.uniforms.uPower.value = 0.55;
  const walls = new Mesh(wall(spots, top), new ShaderMaterial({
    vertexShader: wallVertex, fragmentShader: wallFragment, transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { uColor: { value: accent }, uDrawn: { value: 0 } },
  }));
  const sound = new Group();
  sound.add(walls, lower, upper);
  [walls, lower, upper].forEach((mesh) => (mesh.frustumCulled = false));
  const soundScene = new Scene();
  soundScene.add(sound);
  const eye = new PerspectiveCamera(30, 1, 0.1, 60);

  // ---- sizes
  let width = 1;
  let height = 1;
  let small = false;
  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    small = width < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
    renderer.setSize(width, height, false);
    flat.right = width;
    flat.top = height;
    flat.updateProjectionMatrix();
  };

  const pointer = new Vector2();
  const lean = new Vector2();
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "mouse") pointer.set((event.clientX / width) * 2 - 1, (event.clientY / height) * 2 - 1);
  };
  let opened = !document.documentElement.dataset.loader;
  const onOpen = () => (opened = true);

  // ---- frames
  let frame = 0;
  let last = performance.now();
  let clock = 0;
  let entry = reducedMotion ? 1 : 0;
  let drawn = reducedMotion ? 1 : 0;
  let turn = 0;
  let first = true;
  let cleared = false;
  const render = (now: number) => {
    frame = requestAnimationFrame(render);
    const delta = MathUtils.clamp((now - last) / 1000, 0, 0.05);
    last = now;
    clock += reducedMotion ? 0 : delta;
    lean.lerp(pointer, 1 - Math.exp(-delta * 3));
    if (opened) entry = Math.min(1, entry + delta / 1.5);

    const start = find("start")?.getBoundingClientRect();
    const land = find("land")?.getBoundingClientRect();
    const box = find("sound")?.getBoundingClientRect();
    const seesPhones = start && land && land.bottom > -height * 0.2;
    const seesSound = box && box.top < height && box.bottom > 0;
    if (!seesPhones && !seesSound && cleared) return;
    renderer.setViewport(0, 0, width, height);
    renderer.clear();
    cleared = true;

    if (seesPhones) {
      cleared = false;
      // The way from one place to the other is as long as the page between them.
      const way = land.top + land.height / 2 - (start.top + start.height / 2);
      const gone = window.scrollY / Math.max(1, land.top + window.scrollY + land.height / 2 - height / 2);
      const t = MathUtils.smootherstep(gone, 0.05, 0.92);
      const x = MathUtils.lerp(start.left + start.width / 2, land.left + land.width / 2, t);
      const y = start.top + start.height / 2 + way * MathUtils.smoothstep(gone, 0, 1);
      const size = MathUtils.lerp(start.height, land.height, t) / 3;
      const pop = 1 - Math.pow(1 - entry, 4);
      turn = MathUtils.lerp(turn, reducedMotion ? 0 : gone, 1 - Math.exp(-delta * 9));
      pose.position.set(x, height - y - (1 - pop) * 120, 0);
      pose.scale.setScalar(size * (0.8 + 0.2 * pop));
      pose.rotation.set(0.16 + lean.y * 0.14, 0.72 + turn * Math.PI * 2.1 + (1 - pop) * -1.4 + lean.x * 0.22 + Math.sin(clock * 0.6) * 0.05, -0.12 + 0.1 * t);
      renderer.render(phoneScene, flat);
    }

    if (seesSound) {
      cleared = false;
      if (box.top < height * 0.62) drawn = Math.min(1, drawn + delta / 2.2);
      const eased = drawn * drawn * (3 - 2 * drawn);
      eye.aspect = box.width / box.height;
      const far = Math.max(11.6, 21 / eye.aspect);
      eye.fov = 30;
      eye.position.set(0, far * 0.62, far * 0.86);
      eye.lookAt(0, 0.3, 0);
      eye.updateProjectionMatrix();
      const passed = MathUtils.clamp((height - box.top) / (height + box.height), 0, 1);
      sound.rotation.y = -0.42 + passed * 0.75 + lean.x * 0.1;
      for (const { material } of [upper, lower]) {
        material.uniforms.uDrawn.value = eased;
        material.uniforms.uPlay.value = (clock / 9) % 1;
        material.uniforms.uSize.value.set(box.width, box.height);
        material.uniforms.uWidth.value = small ? 2.2 : 3;
      }
      walls.material.uniforms.uDrawn.value = eased;
      renderer.setViewport(box.left, height - box.bottom, box.width, box.height);
      renderer.render(soundScene, eye);
    }
    if (first) {
      first = false;
      onReady();
    }
  };

  // ---- the footer needs the finished portrait, also when somebody starts on this page
  const makeCutout = () => {
    if (cutout.get()) return;
    const figure = new Portrait({ renderer, settings: site.hero.portrait, theme, blank: null, small: true, still: true });
    figure.load(() => void figure.cut().finally(() => figure.dispose()));
  };
  const later = window.setTimeout(makeCutout, 2500);

  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(render);
  };
  const onVisibility = () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else if (frame) start();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("loader:open", onOpen);
  document.addEventListener("visibilitychange", onVisibility);
  resize();
  let removed = false;
  void Promise.all([renderer.compileAsync(phoneScene, flat), renderer.compileAsync(soundScene, eye)]).then(() => {
    if (!removed) start();
  });

  return () => {
    removed = true;
    cancelAnimationFrame(frame);
    window.clearTimeout(later);
    observer.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("loader:open", onOpen);
    document.removeEventListener("visibilitychange", onVisibility);
    phones.dispose();
    [upper, lower, walls].forEach((mesh) => {
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    renderer.dispose();
  };
}
