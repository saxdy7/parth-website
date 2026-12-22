import {
  Color, DynamicDrawUsage, Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, MathUtils, Matrix4, Mesh,
  MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, Scene, ShaderMaterial, SRGBColorSpace,
  type Texture, TextureLoader, Vector2, Vector3, VideoTexture, WebGLRenderer,
} from "three";
import type { ProjectWithMedia, SceneSettings, SectionId, Theme } from "@/content";
import { createSlots, formations, type Pose, type Slot, timelineCentre, timelineLift, timelinePlayheadX, timelineTilt, type View } from "./formations";
import { screenFragment, screenVertex } from "./shaders";

type Options = {
  canvas: HTMLCanvasElement;
  projects: ProjectWithMedia[];
  settings: SceneSettings;
  theme: Theme;
  reducedMotion: boolean;
  onReady: () => void;
  onSelect: (slug: string) => void;
};

type Screen = { slot: Slot; mesh: Mesh<PlaneGeometry, ShaderMaterial>; project: number; hover: number };
type Anchor = { id: SectionId; top: number; bottom: number };

const smooth = (t: number) => t * t * (3 - 2 * t);
const makePose = (): Pose => ({ position: new Vector3(), rotation: new Quaternion(), width: 1, bend: 0 });

/** Starts the 3D scene on a canvas and returns a function that removes it again. */
export function startStage({ canvas, projects, settings, theme, reducedMotion, onReady, onSelect }: Options) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const background = new Color(theme.colors.background);
  const accent = new Color(theme.colors.accent);
  renderer.setClearColor(background, 1);
  renderer.outputColorSpace = SRGBColorSpace;

  const small = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  const count = Math.max(12, small ? Math.min(settings.screens, 24) : settings.screens);
  const speed = reducedMotion ? 0 : settings.speed;

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 60);
  const geometry = new PlaneGeometry(1, 1, 24, 6);
  const fog = new Vector2(9, 24);

  // ---- textures: one per project, shared by every screen that shows it
  const loader = new TextureLoader();
  const posters: Texture[] = [];
  const videos: { element: HTMLVideoElement; texture: VideoTexture; project: number; ready: boolean }[] = [];
  const setMap = (project: number, texture: Texture, isVideo: boolean) => {
    for (const screen of screens) {
      if (screen.project !== project) continue;
      const { uniforms } = screen.mesh.material;
      uniforms.uMap.value = texture;
      uniforms.uHasMap.value = 1;
      uniforms.uIsVideo.value = isVideo ? 1 : 0;
    }
  };

  // ---- screens
  const slots = createSlots(projects.map((project) => project.aspect), count, small ? 5 : 7);
  const screens: Screen[] = slots.map((slot) => {
    const material = new ShaderMaterial({
      vertexShader: screenVertex,
      fragmentShader: screenFragment,
      transparent: true,
      side: 2,
      uniforms: {
        uMap: { value: null }, uHasMap: { value: 0 }, uIsVideo: { value: 0 },
        uSize: { value: new Vector2(1, 1) }, uRadius: { value: 0.08 }, uBend: { value: 0 }, uFlex: { value: 0 },
        uKey: { value: reducedMotion ? 1 : 0 }, uSeed: { value: slot.seed }, uDim: { value: 0 }, uHover: { value: 0 },
        uFog: { value: fog }, uGreen: { value: accent }, uBackground: { value: background },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { slot, mesh, project: slot.index % projects.length, hover: 0 };
  });

  let loaded = 0;
  let introStart = 0;
  let disposed = false;
  const settled = () => {
    loaded += 1;
    if (loaded === projects.length && !introStart) introStart = performance.now();
  };
  projects.forEach((project, index) => {
    loader.load(
      project.poster,
      (texture) => {
        if (disposed) return texture.dispose();
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        texture.minFilter = LinearMipmapLinearFilter;
        posters.push(texture);
        if (!videos.some((video) => video.project === index && video.ready)) setMap(index, texture, false);
        settled();
      },
      undefined,
      settled,
    );
  });

  // ---- a few screens play real footage
  const live = reducedMotion || small ? 0 : Math.min(settings.liveVideos, projects.length);
  for (let i = 0; i < live; i++) {
    const project = Math.floor((i * projects.length) / live);
    const element = document.createElement("video");
    element.muted = true;
    element.loop = true;
    element.playsInline = true;
    element.preload = "auto";
    element.src = projects[project].loop;
    const texture = new VideoTexture(element);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearFilter;
    const video = { element, texture, project, ready: false };
    element.addEventListener("playing", () => {
      if (video.ready || disposed) return;
      video.ready = true;
      setMap(project, texture, true);
    });
    videos.push(video);
  }
  let videosPlaying = false;
  const playVideos = (play: boolean) => {
    if (play === videosPlaying) return;
    videosPlaying = play;
    for (const { element } of videos) {
      if (play) element.play().catch(() => {});
      else element.pause();
    }
  };

  // ---- playhead and sound track, only visible in the timeline formation
  const timeline = new Group();
  timeline.position.copy(timelineCentre);
  timeline.quaternion.copy(timelineTilt);
  const playheadMaterial = new MeshBasicMaterial({ color: theme.colors.text, transparent: true, opacity: 0, depthTest: false });
  const playhead = new Mesh(new PlaneGeometry(0.035, 4.2), playheadMaterial);
  playhead.position.set(timelinePlayheadX, 0, 0.02);
  playhead.renderOrder = 10;
  const barCount = 220;
  const barMaterial = new MeshBasicMaterial({ color: accent, transparent: true, opacity: 0 });
  const bars = new InstancedMesh(new PlaneGeometry(1, 1), barMaterial, barCount);
  bars.instanceMatrix.setUsage(DynamicDrawUsage);
  bars.frustumCulled = false;
  timeline.add(bars, playhead);
  scene.add(timeline);
  const barMatrix = new Matrix4();
  const drawSound = (offset: number) => {
    for (let i = 0; i < barCount; i++) {
      const n = i + Math.floor(offset / 0.1);
      const beat = Math.pow(Math.abs(Math.cos(n * 0.196)), 6);
      const height = 0.06 + (0.16 + 0.62 * beat) * (0.45 + 0.55 * Math.abs(Math.sin(n * 12.9898) * Math.cos(n * 4.1)));
      barMatrix.makeScale(0.055, height, 1).setPosition((i - barCount / 2) * 0.1 - (offset % 0.1), -1.72, 0);
      bars.setMatrixAt(i, barMatrix);
    }
    bars.instanceMatrix.needsUpdate = true;
  };

  // ---- page layout: which section is on screen, and how far through it we are
  let anchors: Anchor[] = [];
  let viewportHeight = window.innerHeight;
  const measure = () => {
    viewportHeight = window.innerHeight;
    anchors = [...document.querySelectorAll<HTMLElement>("[data-section]")].map((element) => {
      const box = element.getBoundingClientRect();
      return { id: element.dataset.section as SectionId, top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
    });
  };
  const view: View = { halfHeight: 1, halfWidth: 1, portrait: false, time: 0, progress: 0 };
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    view.portrait = camera.aspect < 0.85;
    camera.fov = view.portrait ? 54 : 40;
    camera.updateProjectionMatrix();
    view.halfHeight = Math.tan(MathUtils.degToRad(camera.fov / 2));
    view.halfWidth = view.halfHeight * camera.aspect;
    measure();
  };

  // ---- pointer: parallax, hover and click on the hero wall
  const pointer = new Vector2();
  const ray = new Raycaster();
  let overWall = false;
  let hitArea: HTMLElement | null = null;
  let hovered: Screen | null = null;
  const onPointerMove = (event: PointerEvent) => {
    pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    const target = event.target as Element | null;
    overWall = event.pointerType === "mouse" && target instanceof HTMLElement && target.hasAttribute("data-scene-hit");
    if (overWall) hitArea = target as HTMLElement;
  };
  const pick = () => {
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(screens.map((screen) => screen.mesh), false)[0];
    return hit ? screens.find((screen) => screen.mesh === hit.object) ?? null : null;
  };
  const onClick = (event: MouseEvent) => {
    if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute("data-scene-hit")) return;
    pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    const screen = pick();
    if (screen) onSelect(projects[screen.project].slug);
  };

  // ---- frame loop
  const from = makePose();
  const to = makePose();
  const look = new Vector2();
  let clock = 0;
  let last = performance.now();
  let lastScroll = window.scrollY;
  let flex = 0;
  let frame = 0;
  let first = true;

  const sectionProgress = (anchor: Anchor, scroll: number) =>
    MathUtils.clamp((scroll + viewportHeight - anchor.top) / (anchor.bottom - anchor.top + viewportHeight), 0, 1);
  const dimOf = (id: SectionId) => {
    const section = settings.sections[id];
    return view.portrait || small ? section.dimMobile ?? section.dim : section.dim;
  };

  const render = (now: number) => {
    frame = requestAnimationFrame(render);
    const delta = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += delta * speed;
    if (!anchors.length) return;

    const scroll = window.scrollY;
    const centre = scroll + viewportHeight / 2;
    const velocity = delta > 0 ? (scroll - lastScroll) / delta / viewportHeight : 0;
    lastScroll = scroll;
    flex += (MathUtils.clamp(reducedMotion ? 0 : velocity * 0.12, -0.35, 0.35) - flex) * (1 - Math.exp(-delta * 6));

    // Two sections are blended while the line between them crosses the middle of the window.
    let current = anchors.findIndex((anchor) => centre < anchor.bottom);
    if (current < 0) current = anchors.length - 1;
    const reach = viewportHeight * 0.42;
    let a = current;
    let b = current;
    let blend = 0;
    if (current + 1 < anchors.length && centre > anchors[current].bottom - reach) {
      b = current + 1;
      blend = (centre - (anchors[current].bottom - reach)) / (reach * 2);
    } else if (current > 0 && centre < anchors[current].top + reach) {
      a = current - 1;
      blend = (centre - (anchors[current].top - reach)) / (reach * 2);
    }
    if (reducedMotion) blend = Math.round(blend);

    const formA = settings.sections[anchors[a].id].formation;
    const formB = settings.sections[anchors[b].id].formation;
    const progressA = reducedMotion ? 0.5 : sectionProgress(anchors[a], scroll);
    const progressB = reducedMotion ? 0.5 : sectionProgress(anchors[b], scroll);
    // Darken early and brighten late, so screens are never bright behind the next section's text.
    const dimA = dimOf(anchors[a].id);
    const dimB = dimOf(anchors[b].id);
    const dim = MathUtils.lerp(dimA, dimB, smooth(MathUtils.clamp(blend * 1.8 - (dimB < dimA ? 0.8 : 0), 0, 1)));
    const intro = reducedMotion ? 10 : introStart ? (now - introStart) / 1000 / Math.max(0.1, settings.introSeconds) : 0;
    playVideos(!document.hidden && dim < 0.6 && introStart > 0);

    if (overWall && !small) {
      const next = pick();
      if (next !== hovered) {
        hovered = next;
        if (hitArea) hitArea.style.cursor = next ? "pointer" : "";
      }
    } else if (hovered) {
      hovered = null;
      if (hitArea) hitArea.style.cursor = "";
    }

    view.time = clock;
    for (const screen of screens) {
      const { slot, mesh } = screen;
      const { uniforms } = mesh.material;
      const t = smooth(MathUtils.clamp(blend * 1.45 - slot.seed * 0.45, 0, 1));
      view.progress = progressA;
      formations[formA](slot, view, from);
      if (t > 0) {
        view.progress = progressB;
        formations[formB](slot, view, to);
        from.position.lerp(to.position, t);
        from.position.z -= Math.sin(t * Math.PI) * 1.6 * (formA === formB ? 0 : 1);
        from.rotation.slerp(to.rotation, t);
        from.width = MathUtils.lerp(from.width, to.width, t);
        from.bend = MathUtils.lerp(from.bend, to.bend, t);
      }
      screen.hover += ((screen === hovered ? 1 : 0) - screen.hover) * (1 - Math.exp(-delta * 12));

      const width = from.width * (1 + screen.hover * 0.04);
      mesh.position.copy(from.position);
      mesh.quaternion.copy(from.rotation);
      mesh.scale.set(width, width / slot.aspect, 1);
      uniforms.uSize.value.set(width, width / slot.aspect);
      uniforms.uBend.value = from.bend;
      uniforms.uFlex.value = flex;
      uniforms.uHover.value = screen.hover;
      uniforms.uDim.value = dim;
      const opened = MathUtils.clamp(intro * 1.8 - slot.seed * 0.8, 0, 1);
      const footage = MathUtils.lerp(formA === "screens" ? 0 : 1, formB === "screens" ? 0 : 1, t);
      uniforms.uKey.value = Math.min(opened, footage);
      mesh.visible = dim < 0.99;
    }

    const timelineAmount =
      (formA === "timeline" ? 1 - smooth(MathUtils.clamp(blend * 2, 0, 1)) : 0) +
      (formB === "timeline" && b !== a ? smooth(MathUtils.clamp(blend * 2 - 1, 0, 1)) : 0);
    timeline.visible = timelineAmount > 0.001;
    if (timeline.visible) {
      const progress = formB === "timeline" ? progressB : progressA;
      timeline.position.y = timelineCentre.y + (view.portrait ? timelineLift : 0);
      bars.visible = !view.portrait || viewportHeight > 720;
      drawSound(clock * 0.12 + progress * 4 + 100);
      playheadMaterial.opacity = timelineAmount;
      barMaterial.opacity = timelineAmount * 0.85;
      playhead.scale.y = view.portrait ? 0.8 : 1;
    }

    const parallax = reducedMotion || small ? 0 : settings.parallax;
    look.lerp(pointer, 1 - Math.exp(-delta * 3));
    camera.position.set(look.x * 0.35 * parallax, look.y * 0.22 * parallax, 0);
    camera.rotation.set(look.y * 0.025 * parallax, -look.x * 0.04 * parallax, 0);

    renderer.render(scene, camera);
    if (first) {
      first = false;
      onReady();
    }
  };

  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(render);
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      playVideos(false);
    } else start();
  };
  const onContextLost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
  };

  const canvasObserver = new ResizeObserver(resize);
  const pageObserver = new ResizeObserver(measure);
  canvasObserver.observe(canvas);
  pageObserver.observe(document.body);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", start);
  resize();
  if (!document.hidden) start();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    canvasObserver.disconnect();
    pageObserver.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("click", onClick);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", start);
    if (hitArea) hitArea.style.cursor = "";
    for (const { element, texture } of videos) {
      element.pause();
      element.removeAttribute("src");
      element.load();
      texture.dispose();
    }
    posters.forEach((texture) => texture.dispose());
    screens.forEach((screen) => screen.mesh.material.dispose());
    geometry.dispose();
    playhead.geometry.dispose();
    playheadMaterial.dispose();
    bars.geometry.dispose();
    barMaterial.dispose();
    bars.dispose();
    renderer.dispose();
  };
}
