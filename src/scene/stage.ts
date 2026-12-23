import {
  AddEquation, AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, DataTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter,
  MathUtils, Matrix4, Mesh, NoToneMapping, OneMinusSrcAlphaFactor, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, SrcAlphaFactor, SRGBColorSpace, type Texture,
  Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, ZeroFactor,
} from "three";
import type { ProjectWithMedia, SceneSettings, SectionId, Site, Theme } from "@/content";
import { Film } from "./films";
import { letterHeadline, letterSlate } from "./lettering";
import { Panel, type Picture, type Shared } from "./panel";
import { Portrait } from "./portrait";
import {
  beamsFragment, bladeFragment, dustFragment, dustVertex, floorFragment, floorVertex, lensFragment, panelVertex, passVertex, textFragment,
} from "./shaders";

type Options = {
  canvas: HTMLCanvasElement;
  projects: ProjectWithMedia[];
  site: Site;
  settings: SceneSettings;
  theme: Theme;
  /** Resolved font-family of the page. */
  font: string;
  reducedMotion: boolean;
  onReady: () => void;
};

// ---------------------------------------------------------------------------
// How it works
//
// The hall is one long room. Every element on the page with a `data-shot`
// attribute gets its own place in it, one behind the other, in page order.
// Scrolling moves the camera from place to place, always forwards.
//
//   hero      the portrait. It fills the window, then turns out to be the big screen:
//             the camera steps back, the picture is finished, and we fly into the film
//   film      one project on its own screen (data-film, data-side)
//   index     a wall-sized screen behind the project list
//   side      a screen beside the text (services)
//   timeline  every project in a row, sliding past a blade of light
//   empty     nothing but dust: for sections that bring their own pictures
//   slate     the lit, empty screen behind the contact form
//
// A component changes the film on a screen with showFilm() from ./cue.
// ---------------------------------------------------------------------------

type ShotKind = "hero" | "film" | "index" | "side" | "timeline" | "empty" | "slate";
type Key = { at: number; position: Vector3; target: Vector3; focus: number; light: number };
type Shot = {
  element: HTMLElement;
  kind: ShotKind;
  section: SectionId;
  panel: Panel | null;
  z: number;
  top: number;
  bottom: number;
  enter: Key;
  leave: Key;
};

const clamp01 = (value: number) => MathUtils.clamp(value, 0, 1);
const smooth = (value: number) => value * value * (3 - 2 * value);
const makeKey = (): Key => ({ at: 0, position: new Vector3(), target: new Vector3(), focus: 10, light: 1 });
const wrap = (value: number, length: number) => ((((value + length / 2) % length) + length) % length) - length / 2;

/** Starts the hall on a canvas and returns a function that removes it again. */
export function startStage({ canvas, projects, site, settings, theme, font, reducedMotion, onReady }: Options) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.autoClear = true;
  renderer.setClearColor(0x000000, 1);

  const small = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  const speed = reducedMotion ? 0 : settings.speed;
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 90);
  const mirror = new PerspectiveCamera();
  mirror.matrixAutoUpdate = false;
  mirror.matrixWorldAutoUpdate = false;
  const flip = new Matrix4().makeScale(1, -1, 1);

  const blank = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const shared: Shared = { uFocus: { value: 12 }, uHaze: { value: settings.haze }, uTime: { value: 0 } };
  const radius = Math.min(0.2, theme.radius / 110);

  // ---- films
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const upload = (texture: Texture) => renderer.initTexture(texture);
  const films = new Map<string, Film>();
  for (const project of projects) {
    films.set(project.slug, new Film({ poster: project.poster, video: project.loop, aspect: project.aspect }, blank, !reducedMotion, anisotropy, upload));
  }
  const opener = new Film({ poster: site.hero.film.poster, video: site.hero.film.video, aspect: site.hero.film.aspect }, blank, !reducedMotion, anisotropy, upload);
  const allFilms = [opener, ...films.values()];
  const still = (texture: CanvasTexture, aspect: number): Picture => ({ texture, info: new Vector4(aspect, 0, 1, 0) });

  // ---- lettering
  const headline = letterHeadline(site.hero.line, 2, font, Math.min(2048, renderer.capabilities.maxTextureSize));
  const figure = new Portrait({ renderer, settings: site.hero.portrait, theme, blank, small, still: reducedMotion });
  const slate = letterSlate(site.contact.title, font, 16 / 9);
  const slatePicture = still(slate.texture, slate.aspect);
  // Below 1024 px the page shows the title itself, so the screen stays empty.
  const emptySlate = letterSlate("", font, 16 / 9);
  const emptySlatePicture = still(emptySlate.texture, slate.aspect);
  const unit = new PlaneGeometry(1, 1);
  const lettersMaterial = new ShaderMaterial({
    vertexShader: panelVertex, fragmentShader: textFragment, transparent: true,
    // Clears the alpha channel behind the letters, which keeps them out of the light beams.
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
    uniforms: { uText: { value: headline.texture }, uColor: { value: new Color(theme.colors.text) }, uOpacity: { value: 0 } },
  });
  const letters = new Mesh(unit, lettersMaterial);
  letters.renderOrder = 9;
  scene.add(letters);

  // ---- floor
  const mirrorTarget = new WebGLRenderTarget(4, 4, { type: HalfFloatType, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
  const floorMaterial = new ShaderMaterial({
    vertexShader: floorVertex, fragmentShader: floorFragment,
    uniforms: {
      uMirror: { value: mirrorTarget.texture }, uResolution: { value: new Vector2(1, 1) }, uColor: { value: new Color(theme.colors.background) },
      uReflection: { value: settings.reflection }, uLevels: { value: 9 }, uTime: shared.uTime,
    },
  });
  const floor = new Mesh(new PlaneGeometry(160, 120), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.renderOrder = -10;
  scene.add(floor);

  // ---- dust
  const dustCount = Math.round(settings.dust * (small ? 0.4 : 1));
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute("position", new BufferAttribute(Float32Array.from({ length: dustCount * 3 }, () => Math.random()), 3));
  dustGeometry.setAttribute("aSeed", new BufferAttribute(Float32Array.from({ length: dustCount }, () => Math.random()), 1));
  const dustMaterial = new ShaderMaterial({
    vertexShader: dustVertex, fragmentShader: dustFragment, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: {
      uMapA: { value: blank }, uMapB: { value: blank }, uInfoA: { value: opener.info }, uInfoB: { value: new Vector4(1, 0, 0, 0) },
      uMix: { value: 0 }, uAspect: { value: 1 }, uCamera: { value: new Vector3() }, uTime: shared.uTime, uPixel: { value: 1 },
      uBox: { value: new Vector3(16, 7, 22) }, uOpacity: { value: 0.5 },
    },
  });
  const dust = new Points(dustGeometry, dustMaterial);
  dust.frustumCulled = false;
  dust.renderOrder = 8;
  scene.add(dust);

  // ---- the row of clips and the blade of light it slides past
  const bladeMaterial = new ShaderMaterial({
    vertexShader: panelVertex, fragmentShader: bladeFragment, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uColor: { value: new Color(theme.colors.text) }, uOpacity: { value: 1 } },
  });
  const blade = new Mesh(unit, bladeMaterial);
  blade.renderOrder = 6;
  blade.visible = false;
  scene.add(blade);
  type Clip = { panel: Panel; x: number };
  let clips: Clip[] = [];
  let clipsLength = 1;
  let clipHeight = 1;

  // ---- places in the hall, one per data-shot element
  const defaultFilm = projects[0].slug;
  const shots: Shot[] = [...document.querySelectorAll<HTMLElement>("[data-shot]")].map((element) => {
    const kind = element.dataset.shot as ShotKind;
    const section = element.closest<HTMLElement>("[data-section]")?.dataset.section as SectionId;
    let panel: Panel | null = null;
    if (kind !== "empty" && kind !== "timeline") {
      const film = films.get(element.dataset.film ?? defaultFilm) ?? films.get(defaultFilm)!;
      panel = new Panel(kind === "hero" ? figure.picture : kind === "slate" ? slatePicture : film, blank, radius, shared);
      panel.flexible = kind === "side";
      scene.add(panel.group);
    }
    if (kind === "timeline") {
      const count = Math.max(12, projects.length);
      clips = Array.from({ length: count }, (_, i) => {
        const clip = new Panel(films.get(projects[i % projects.length].slug)!, blank, radius * 0.7, shared);
        scene.add(clip.group);
        return { panel: clip, x: 0 };
      });
    }
    return { element, kind, section, panel, z: 0, top: 0, bottom: 0, enter: makeKey(), leave: makeKey() };
  });
  const heroShot = shots.find((shot) => shot.kind === "hero");

  // ---- where the camera stands for each place
  let viewport = 1;
  let half = 1;
  let portrait = false;
  const seen = (distance: number) => 2 * half * distance;
  const distanceFor = (height: number, width: number) => Math.max(height, width / camera.aspect) / (2 * half);
  const lightOf = (section: SectionId) => {
    const light = settings.light[section];
    return typeof light === "number" ? light : small || portrait ? light.mobile : light.desktop;
  };

  /** Where the camera stands when the portrait has become a screen. */
  const hall = makeKey();

  const place = () => {
    let last = 0;
    shots.forEach((shot, index) => {
      const { kind, panel, enter, leave } = shot;
      let distance = 10;
      let forward = 0.5;
      const at = new Vector3();
      const look = new Vector3();
      const set = (gap: number) => (index === 0 ? 0 : last - distance - gap);

      if (kind === "hero" && panel) {
        const height = portrait ? 6 : 5;
        const aspect = camera.aspect;
        distance = portrait ? distanceFor(11.6, height * aspect * 1.12) : distanceFor(10.4, 13.4);
        shot.z = set(3);
        panel.resize(height, aspect);
        panel.group.position.set(0, portrait ? 3.5 : 4.1, shot.z);
        const letterHeight = 1.8;
        letters.visible = !portrait;
        letters.scale.set(letterHeight * headline.aspect, letterHeight, 1);
        letters.position.set(0, letterHeight / 2 + 0.02, shot.z + 3.6);
        at.set(0, 2, shot.z + distance);
        look.set(0, portrait ? 1.6 : 2, shot.z);
      } else if (kind === "film" && panel) {
        const aspect = panel.picture.info.x;
        const right = shot.element.dataset.side === "right";
        const side = portrait ? 0 : right ? 1 : -1;
        const height = 4.4 / Math.pow(Math.max(aspect, 0.5), 0.4);
        distance = portrait ? distanceFor(height / 0.54, height * aspect * 1.14) : distanceFor(height / 0.74, (height * aspect) / 0.54);
        shot.z = set(3.5);
        panel.resize(height, aspect);
        const lift = portrait ? 0.1 : 0.16;
        const width = seen(distance) * camera.aspect;
        const offset = side * Math.min(0.24 * width, 0.455 * width - height * aspect * 0.5);
        panel.group.position.set(offset, height / 2 + lift, shot.z);
        panel.group.rotation.y = -side * 0.2;
        at.set(-side * 0.5, portrait ? 1.9 : 1.75, shot.z + distance);
        look.set(0, height / 2 + lift - (portrait ? 0.17 : 0.03) * seen(distance), shot.z);
        forward = 0;
      } else if (kind === "index" && panel) {
        const aspect = portrait ? 0.8 : 1.9;
        const height = portrait ? 7 : 5.6;
        distance = distanceFor(height * 1.22, height * aspect * (portrait ? 1 : 1.12));
        shot.z = set(4);
        panel.resize(height, aspect);
        panel.group.position.set(0, height / 2 + 0.25, shot.z);
        at.set(0, 2.2, shot.z + distance);
        look.set(0, height / 2 - 0.1, shot.z);
        forward = 1.6;
      } else if (kind === "side" && panel) {
        const height = 3.7;
        distance = distanceFor(height * 1.75, 11);
        shot.z = set(4);
        panel.resize(height, panel.picture.info.x);
        panel.group.position.set(portrait ? 0 : 0.27 * seen(distance) * camera.aspect, 2.55, shot.z);
        panel.group.rotation.y = portrait ? 0 : -0.34;
        at.set(portrait ? 0 : -0.6, 1.9, shot.z + distance);
        look.set(0, 2.2, shot.z);
      } else if (kind === "timeline") {
        clipHeight = portrait ? 2.6 : 2.7;
        distance = portrait ? distanceFor(8.8, 4.4) : distanceFor(7.6, 12);
        shot.z = set(5);
        let x = 0;
        for (const clip of clips) {
          const aspect = clip.panel.picture.info.x;
          clip.panel.resize(clipHeight, aspect);
          clip.x = x + (clipHeight * aspect) / 2;
          x += clipHeight * aspect + 0.14;
        }
        clipsLength = x;
        blade.scale.set(1.5, clipHeight + 1.5, 1);
        blade.position.set(0, (clipHeight + 1.5) / 2, shot.z + 0.3);
        at.set(portrait ? 0 : 1.6, 2.5, shot.z + distance);
        look.set(0, portrait ? 1.3 : 1.45, shot.z);
      } else if (kind === "slate" && panel) {
        panel.show(canvas.clientWidth < 1024 ? emptySlatePicture : slatePicture);
        const height = 3.3;
        distance = distanceFor(height * 2.1, portrait ? 7.4 : 12.6);
        forward = 0;
        shot.z = set(4);
        panel.resize(height, slate.aspect);
        const width = seen(distance) * camera.aspect;
        panel.group.position.set(portrait ? 0 : -0.235 * width, 3.95, shot.z);
        panel.group.rotation.y = portrait ? 0 : 0.16;
        at.set(portrait ? 0 : 0.4, 2.1, shot.z + distance);
        look.set(0, 2.45, shot.z);
      } else {
        shot.z = last - 7;
        distance = 1;
        at.set(0, 2.1, last - 2.5);
        look.set(0, 2.1, last - 12);
        forward = 2.5;
      }
      last = shot.z;

      enter.position.copy(at);
      enter.target.copy(look);
      enter.focus = kind === "empty" ? 6 : distance;
      enter.light = lightOf(shot.section);
      leave.position.copy(at).lerp(look, forward / Math.max(1, at.distanceTo(look)));
      leave.target.copy(look);
      leave.focus = enter.focus - (kind === "empty" ? 0 : forward);
      leave.light = enter.light;
      if (kind === "hero" && panel) {
        // Starts and ends with the screen filling the whole window. In between the camera stands in the hall.
        const fill = panel.size.y / (2 * half);
        hall.position.copy(at);
        hall.target.copy(look);
        hall.focus = distance;
        enter.position.set(0, panel.group.position.y, shot.z + fill);
        enter.target.set(0, panel.group.position.y, shot.z);
        enter.focus = fill;
        leave.position.copy(enter.position).setZ(shot.z + fill * 0.93);
        leave.target.copy(enter.target);
        leave.focus = fill;
        if (reducedMotion) {
          leave.position.copy(enter.position);
        }
      }
    });
  };

  const measure = () => {
    viewport = window.innerHeight;
    for (const shot of shots) {
      const box = shot.element.getBoundingClientRect();
      shot.top = box.top + window.scrollY;
      shot.bottom = box.bottom + window.scrollY;
      shot.enter.at = shot.top;
      shot.leave.at = Math.max(shot.top, shot.bottom - viewport);
    }
  };

  // ---- picture size and lens
  const lens = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const sceneTarget = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: small ? 0 : 4 });
  const beamsA = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false });
  const beamsB = beamsA.clone();
  const beamsMaterial = new ShaderMaterial({
    vertexShader: passVertex, fragmentShader: beamsFragment, depthTest: false, depthWrite: false,
    uniforms: { uSource: { value: null }, uCentre: { value: new Vector2(0.5, 0.6) }, uLength: { value: 0.6 }, uThreshold: { value: 0.3 } },
  });
  const lensMaterial = new ShaderMaterial({
    vertexShader: passVertex, fragmentShader: lensFragment, depthTest: false, depthWrite: false,
    uniforms: {
      uScene: { value: sceneTarget.texture }, uBeams: { value: beamsB.texture }, uBackground: { value: new Color(theme.colors.background) },
      uHaze: shared.uHaze, uGrain: { value: settings.grain }, uLight: { value: 0 }, uTime: shared.uTime, uResolution: { value: new Vector2() },
      uPortrait: { value: figure.picture.texture }, uDirect: { value: 0 },
    },
  });
  const passScene = new Scene();
  const passMesh = new Mesh(new PlaneGeometry(2, 2), beamsMaterial);
  passMesh.frustumCulled = false;
  passScene.add(passMesh);

  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.4 : 1.5);
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(clientWidth, clientHeight, false);
    const width = Math.round(clientWidth * ratio);
    const height = Math.round(clientHeight * ratio);
    sceneTarget.setSize(width, height);
    beamsA.setSize(width >> 2, height >> 2);
    beamsB.setSize(width >> 2, height >> 2);
    mirrorTarget.setSize(width >> 1, height >> 1);
    floorMaterial.uniforms.uResolution.value.set(width, height);
    floorMaterial.uniforms.uLevels.value = Math.log2(Math.max(width, height) / 2);
    lensMaterial.uniforms.uResolution.value.set(clientWidth, clientHeight);
    dustMaterial.uniforms.uPixel.value = ratio;
    camera.aspect = clientWidth / clientHeight;
    portrait = camera.aspect < 0.85;
    figure.resize(width, height, camera.aspect);
    camera.fov = portrait ? 46 : 32;
    camera.updateProjectionMatrix();
    half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    place();
    measure();
  };

  // ---- the opening
  let loaded = false;
  figure.load(() => (loaded = true));
  opener.loadPoster();
  let invitation = 0;
  // The loading screen says when it opens. From then on the portrait invites visitors to touch it.
  const onOpen = () => {
    invitation = performance.now() + 700;
  };

  // ---- pointer: the camera leans a little towards it
  const pointer = new Vector2();
  const lean = new Vector2();
  const onPointerMove = (event: PointerEvent) => {
    if (window.scrollY < viewport * 0.3) figure.point(event.clientX / canvas.clientWidth, 1 - event.clientY / canvas.clientHeight);
    if (event.pointerType === "mouse") pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
  };
  const onPointerOut = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !event.relatedTarget) figure.release();
  };
  const onCue = (event: Event) => {
    const { shot, slug } = (event as CustomEvent<{ shot: ShotKind; slug: string }>).detail;
    const film = films.get(slug);
    const panel = shots.find((item) => item.kind === shot)?.panel;
    if (!film || !panel) return;
    film.loadPoster();
    panel.show(film);
  };

  // ---- frame loop
  const position = new Vector3();
  const target = new Vector3();
  const point = new Vector3();
  const centre = new Vector2(0.5, 0.6);
  let frame = 0;
  let last = performance.now();
  let clock = 0;
  let first = true;
  let drift = 0;
  let slowFrames = 0;
  let countedFrames = 0;
  let idleLoad = 0;

  const render = (now: number) => {
    frame = requestAnimationFrame(render);
    const elapsed = now - last;
    const delta = Math.min(0.05, elapsed / 1000);
    last = now;
    clock += delta * speed;
    shared.uTime.value = clock;
    if (!shots.length) return;

    // Slower graphics cards get a smaller picture instead of a stutter.
    countedFrames += 1;
    if (elapsed > 26) slowFrames += 1;
    if (countedFrames === 90) {
      if (slowFrames > 45 && ratio > 0.75 && clock > 3) {
        ratio = Math.max(0.75, ratio * 0.75);
        resize();
      }
      countedFrames = slowFrames = 0;
    }

    // ---- camera
    const scroll = window.scrollY;
    let index = 0;
    while (index < shots.length - 1 && scroll >= shots[index + 1].enter.at) index += 1;
    const shot = shots[index];
    let from = shot.enter;
    let to = shot.leave;
    let t: number;
    if (scroll < shot.leave.at) {
      t = clamp01((scroll - from.at) / Math.max(1, to.at - from.at));
    } else {
      from = shot.leave;
      to = shots[index + 1]?.enter ?? shot.leave;
      t = to === from ? 0 : clamp01((scroll - from.at) / Math.max(1, to.at - from.at));
      t = smooth(clamp01((t - 0.12) / 0.76));
    }
    if (reducedMotion) t = Math.round(t);
    position.lerpVectors(from.position, to.position, t);
    target.lerpVectors(from.target, to.target, t);
    let focus = MathUtils.lerp(from.focus, to.focus, t);

    // ---- the first stop: step back, finish the picture, fly into the film
    let direct = 0;
    let back = 0;
    const starting = shot.kind === "hero" && from === shot.enter && heroShot?.panel;
    if (starting) {
      const step = reducedMotion ? 0 : smooth(clamp01(t / 0.4));
      const fly = reducedMotion ? 0 : smooth(clamp01((t - 0.64) / 0.36));
      const end = fly > 0 ? shot.leave : shot.enter;
      back = step * (1 - fly);
      position.lerpVectors(end.position, hall.position, back);
      target.lerpVectors(end.target, hall.target, back);
      focus = MathUtils.lerp(end.focus, hall.focus, back);
      direct = 1 - smooth(clamp01(step / 0.025));
      figure.finish = reducedMotion ? 1 : clamp01((t - 0.2) / 0.24);
      heroShot.panel!.show(t > 0.56 ? opener : figure.picture);
      if (t > 0.1) opener.prepare();
    }
    const steady = 1 - direct;
    const light = MathUtils.lerp(from.light, to.light, t);
    shared.uFocus.value = focus;
    lean.lerp(pointer, 1 - Math.exp(-delta * 2.5));
    const parallax = reducedMotion || small ? 0 : settings.parallax;
    camera.position.set(
      position.x + (lean.x * 0.4 * parallax + Math.sin(clock * 0.21) * 0.05) * steady,
      Math.max(0.5, position.y + (lean.y * 0.22 * parallax + Math.sin(clock * 0.27) * 0.03) * steady),
      position.z,
    );
    camera.lookAt(target);
    // At the end of the hall the picture scrolls with the page, so the contact details keep their place under the screen.
    const over = shot.kind === "slate" ? Math.max(0, scroll - shot.enter.at) : 0;
    if (over !== camera.view?.offsetY) camera.setViewOffset(canvas.clientWidth, canvas.clientHeight, 0, over, canvas.clientWidth, canvas.clientHeight);
    camera.updateMatrixWorld();
    floor.position.z = camera.position.z - 40;

    // ---- portrait
    if (invitation && now > invitation) {
      if (figure.resting && direct > 0.9) figure.invite();
      invitation = small ? now + 6500 : 0;
    }
    if (heroShot?.panel?.showing.includes(figure.picture) && (starting || scroll < heroShot.bottom)) figure.render(delta, direct > 0.5);
    lensMaterial.uniforms.uDirect.value = direct;
    lensMaterial.uniforms.uLight.value = light;
    lettersMaterial.uniforms.uOpacity.value = starting ? 0.96 * smooth(clamp01((back - 0.55) / 0.4)) : 0;

    // ---- screens
    for (const film of allFilms) film.wanted = false;
    let brightest: Panel | null = null;
    let best = Infinity;
    const consider = (panel: Panel, ahead: number) => {
      const score = Math.abs(ahead - focus);
      if (ahead > 0.4 && score < best) [best, brightest] = [score, panel];
    };
    const reach = focus + 17;
    // Screens switch on as you walk up to them.
    const nearness = (ahead: number) => smooth(clamp01(1 - (ahead - focus - 1.5) / 7));
    const want = (panel: Panel) => {
      for (const picture of panel.showing) {
        if (picture instanceof Film) {
          picture.loadPoster();
          picture.wanted = true;
        }
      }
    };
    for (const item of shots) {
      if (!item.panel) continue;
      const ahead = camera.position.z - item.panel.group.position.z;
      const visible = ahead > -0.5 && ahead < reach + 8;
      item.panel.group.visible = visible;
      if (!visible) continue;
      if (ahead > 0 && ahead < reach) want(item.panel);
      const near = nearness(ahead);
      // Below 1024 px the contact details take this place, so only the glow stays.
      item.panel.presence = item.kind === "slate" && canvas.clientWidth < 1024 ? 0 : near;
      item.panel.power = near * (item.kind === "hero" && item.panel.picture === figure.picture ? 1 - 0.26 * figure.finish : 1);
      item.panel.update(delta, reducedMotion);
      consider(item.panel, ahead);
    }
    const row = shots.find((item) => item.kind === "timeline");
    if (row) {
      const ahead = camera.position.z - row.z;
      const visible = ahead > -0.5 && ahead < reach + 4;
      blade.visible = visible;
      if (visible) {
        const on = nearness(ahead);
        bladeMaterial.uniforms.uOpacity.value = on;
        drift += delta * speed * 0.16;
        const progress = clamp01((scroll - row.top) / Math.max(1, row.bottom - row.top - viewport));
        const offset = (reducedMotion ? 0.3 : progress) * clipsLength * 0.62 + drift;
        for (const clip of clips) {
          const x = wrap(clip.x - offset, clipsLength);
          const { panel } = clip;
          panel.group.position.set(x, clipHeight / 2 + 0.12, row.z);
          const under = smooth(clamp01(1.25 - Math.abs(x) / (panel.size.x * 0.5 + 0.55)));
          panel.power = (0.13 + under * 0.95) * on;
          panel.presence = on;
          panel.group.position.z = row.z + under * 0.25;
          panel.group.visible = Math.abs(x) < 13;
          if (!panel.group.visible) continue;
          for (const picture of panel.showing) if (picture instanceof Film) picture.loadPoster();
          if (Math.abs(x) < 4 && ahead < focus + 9) want(panel);
          panel.update(delta, reducedMotion);
          if (under > 0.5) consider(panel, ahead);
        }
      } else for (const clip of clips) clip.panel.group.visible = false;
    }
    const awake = !document.hidden && light > 0.03;
    for (const film of allFilms) {
      if (film.wanted && awake) film.play();
      else film.pause();
    }
    // Once the opening has settled, fetch the remaining posters so nothing pops in.
    if (!first && idleLoad < allFilms.length && countedFrames % 12 === 0) allFilms[idleLoad++].loadPoster();
    // The film after the current one gets ready early.
    const upcoming = shots[index + 1]?.panel?.picture;
    if (!first && awake && upcoming instanceof Film) upcoming.prepare();

    // ---- light source for beams and dust
    if (brightest) {
      const panel = brightest as Panel;
      const { uniforms } = dustMaterial;
      uniforms.uMapA.value = panel.picture.texture;
      uniforms.uInfoA.value = panel.picture.info;
      uniforms.uOpacity.value = 0.5 * settings.haze * Math.min(1, panel.power);
      point.copy(panel.group.position).project(camera);
      centre.lerp(new Vector2(MathUtils.clamp(point.x * 0.5 + 0.5, -0.4, 1.4), MathUtils.clamp(point.y * 0.5 + 0.55, -0.4, 1.4)), first ? 1 : 1 - Math.exp(-delta * 5));
      beamsMaterial.uniforms.uCentre.value.copy(centre);
    }
    uniformsCamera();

    if (light < 0.004 || direct > 0.999) {
      renderer.setRenderTarget(null);
      passMesh.material = lensMaterial;
      renderer.render(passScene, lens);
    } else {
      // The floor sees the room upside down.
      floor.visible = dust.visible = false;
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      mirror.matrixWorld.multiplyMatrices(flip, camera.matrixWorld);
      mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
      renderer.setRenderTarget(mirrorTarget);
      renderer.render(scene, mirror);
      floor.visible = true;
      dust.visible = dustCount > 0;
      renderer.setRenderTarget(sceneTarget);
      renderer.render(scene, camera);

      const beam = (source: WebGLRenderTarget, into: WebGLRenderTarget, length: number, threshold: number) => {
        passMesh.material = beamsMaterial;
        beamsMaterial.uniforms.uSource.value = source.texture;
        beamsMaterial.uniforms.uLength.value = length;
        beamsMaterial.uniforms.uThreshold.value = threshold;
        renderer.setRenderTarget(into);
        renderer.render(passScene, lens);
      };
      beam(sceneTarget, beamsA, 0.72, 0.28);
      beam(beamsA, beamsB, 0.14, -0.6);
      renderer.setRenderTarget(null);
      passMesh.material = lensMaterial;
      renderer.render(passScene, lens);
    }
    if (first && (loaded || now > 6000)) {
      first = false;
      onReady();
    }
  };
  const uniformsCamera = () => dustMaterial.uniforms.uCamera.value.copy(camera.position);

  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(render);
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      for (const film of allFilms) film.pause();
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
  document.addEventListener("pointerout", onPointerOut, { passive: true });
  window.addEventListener("loader:open", onOpen);
  window.addEventListener("scene:film", onCue);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", start);
  resize();
  renderer.compile(scene, camera);
  if (!document.hidden) start();

  return () => {
    cancelAnimationFrame(frame);
    canvasObserver.disconnect();
    pageObserver.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerout", onPointerOut);
    window.removeEventListener("loader:open", onOpen);
    window.removeEventListener("scene:film", onCue);
    figure.dispose();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", start);
    allFilms.forEach((film) => film.dispose());
    shots.forEach((shot) => shot.panel?.dispose());
    clips.forEach((clip) => clip.panel.dispose());
    for (const item of [headline.texture, slate.texture, emptySlate.texture, blank, mirrorTarget, sceneTarget, beamsA, beamsB, unit, floor.geometry,
      dustGeometry, passMesh.geometry, lettersMaterial, floorMaterial, dustMaterial, bladeMaterial, beamsMaterial, lensMaterial]) item.dispose();
    renderer.dispose();
  };
}
