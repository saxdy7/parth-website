import { Color, DataTexture, Group, MathUtils, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, type Texture, Vector2, Vector3, Vector4 } from "three";
import type { SceneSettings, Site, Theme } from "@/content";
import { between, clamp01 } from "./cue";
import { Film } from "./films";
import { letterRow } from "./lettering";
import type { Picture } from "./panel";
import { Portrait } from "./portrait";
import { pictureFragment, planeVertex, textFragment } from "./shaders";
import { createRenderer, runFrames } from "./stage";

type Options = {
  canvas: HTMLCanvasElement;
  site: Site;
  settings: SceneSettings;
  theme: Theme;
  /** Resolved font families of the page. */
  fonts: { sans: string; serif: string };
  reducedMotion: boolean;
  onReady: () => void;
};

// ---------------------------------------------------------------------------
// The opening
//
// The portrait fills the window. Scrolling through [the hero section] then
//   1. steps back, so the portrait turns out to be a picture hanging in front of two rows of words
//   2. finishes the picture: grade, colour, headphones
//   3. swaps it for the opening film and flies into it until it fills the window again
//
// Nothing here gives off light: flat colours, sharp pictures.
// ---------------------------------------------------------------------------

/** Starts the opening on a canvas inside the hero and returns a function that removes it again. */
export function startOpening({ canvas, site, settings, theme, fonts, reducedMotion, onReady }: Options) {
  const renderer = createRenderer(canvas);
  renderer.setClearColor(new Color(theme.colors.background), 1);

  const small = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  const section = canvas.closest("section")!;
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 90);
  const blank = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blank.needsUpdate = true;
  const unit = new PlaneGeometry(1, 1);

  // ---- pictures
  const figure = new Portrait({ renderer, settings: site.hero.portrait, theme, blank, small, still: reducedMotion });
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const film = new Film(site.hero.film, blank, !reducedMotion, anisotropy, (texture: Texture) => renderer.initTexture(texture));
  const size = new Vector2(1, 1);
  const screen = new ShaderMaterial({
    vertexShader: planeVertex, fragmentShader: pictureFragment, transparent: true,
    uniforms: {
      uMapA: { value: blank }, uMapB: { value: blank }, uInfoA: { value: figure.picture.info }, uInfoB: { value: new Vector4(1, 0, 0, 0) },
      uMix: { value: 0 }, uCrop: { value: 0 }, uAspect: { value: 1 }, uSize: { value: size }, uRadius: { value: 0 },
    },
  });
  const panel = new Group();
  const plane = new Mesh(unit, screen);
  panel.add(plane);
  scene.add(panel);
  const show = (picture: Picture, slot: "A" | "B") => {
    screen.uniforms[`uMap${slot}`].value = picture.texture;
    screen.uniforms[`uInfo${slot}`].value = picture.info;
  };

  // ---- two rows of words that run behind the picture in opposite directions
  const rows = [
    { lettering: letterRow(site.hero.rows[0], `400 $ ${fonts.serif}`, "normal", -0.02), color: theme.colors.accent, way: 1 },
    { lettering: letterRow(site.hero.rows[1], `750 $ ${fonts.sans}`, "semi-condensed", -0.045), color: theme.colors.text, way: -1 },
  ].map(({ lettering, color, way }) => {
    const material = new ShaderMaterial({
      vertexShader: planeVertex, fragmentShader: textFragment, transparent: true, depthWrite: false,
      uniforms: { uText: { value: lettering.texture }, uColor: { value: new Color(color) }, uOpacity: { value: 0 }, uRepeat: { value: 1 }, uOffset: { value: 0 } },
    });
    const mesh = new Mesh(unit, material);
    mesh.renderOrder = -1;
    scene.add(mesh);
    return { mesh, lettering, way, uniforms: material.uniforms };
  });

  // ---- sizes
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);
  let near = 1;
  let crop = 0;
  let far = 1;
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    const tall = camera.aspect < 0.85;
    camera.fov = tall ? 46 : 32;
    camera.updateProjectionMatrix();
    figure.resize(Math.round(clientWidth * ratio), Math.round(clientHeight * ratio), camera.aspect);

    // At the distance `near` the picture covers the window exactly.
    const height = 5;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    near = height / (2 * half);
    far = near / (tall ? 0.6 : 0.62);
    // On phones the lower part only holds the headline, so the picture loses it on the way back.
    crop = tall ? 0.46 : 0;
    const letters = tall ? 1.25 : 2;
    const long = 60;
    rows.forEach(({ mesh, lettering, way, uniforms }) => {
      mesh.scale.set(long, letters, 1);
      mesh.position.set(0, way * ((height * (1 - crop)) / 2 + letters * (tall ? 0.2 : 0)), -1.3);
      uniforms.uRepeat.value = long / (letters * lettering.aspect);
    });
  };

  // ---- pointer
  const pointer = new Vector2();
  const lean = new Vector2();
  let progress = 0;
  const onPointerMove = (event: PointerEvent) => {
    if (progress < 0.1) figure.point(event.clientX / canvas.clientWidth, 1 - event.clientY / canvas.clientHeight);
    if (event.pointerType === "mouse") pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
  };
  const onPointerOut = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !event.relatedTarget) figure.release();
  };
  // The loading screen says when it opens. From then on the portrait invites visitors to touch it.
  let invitation = 0;
  const onOpen = () => {
    invitation = performance.now() + 700;
  };

  // ---- frames
  const look = new Vector3();
  let loaded = false;
  let first = true;
  let calm = 0;
  let clock = 0;
  let mix = 0;
  let slowFrames = 0;
  let countedFrames = 0;

  const render = (delta: number, elapsed = 0) => {
    const now = performance.now();
    clock += reducedMotion ? 0 : delta * settings.speed;

    // Slower graphics cards get fewer pixels instead of a stutter.
    countedFrames += 1;
    if (elapsed > 0.026) slowFrames += 1;
    if (countedFrames === 90) {
      if (slowFrames > 45 && ratio > 1 && clock > 3) {
        ratio = Math.max(1, ratio * 0.75);
        resize();
      }
      countedFrames = slowFrames = 0;
    }

    const box = section.getBoundingClientRect();
    progress = reducedMotion ? 0 : clamp01(-box.top / Math.max(1, box.height - canvas.clientHeight));
    const back = between(progress, 0, 0.4) * (1 - between(progress, 0.62, 1));
    figure.finish = reducedMotion ? 0 : clamp01((progress - 0.2) / 0.24);
    if (progress > 0.08) film.prepare();

    // ---- which picture
    const wanted = progress > 0.55 && film.ready ? 1 : 0;
    mix = MathUtils.clamp(mix + (wanted ? delta : -delta) / 0.5, 0, 1);
    screen.uniforms.uMix.value = between(mix, 0, 1);
    if (mix < 1) figure.render(delta, progress < 0.02);
    show(figure.picture, "A");
    show(film, "B");
    if (progress > 0.4) film.play();
    else film.pause();
    if (invitation && now > invitation) {
      if (figure.resting && progress < 0.01) figure.invite();
      invitation = small ? now + 6500 : 0;
    }

    // ---- camera and picture
    lean.lerp(pointer, 1 - Math.exp(-delta * 3));
    const sway = small ? 0 : settings.parallax;
    camera.position.set(lean.x * 0.7 * sway * back, lean.y * 0.4 * sway * back, MathUtils.lerp(near, far, back));
    camera.lookAt(look);
    // It turns a little while it moves away and once more while it comes back.
    const turn = Math.sin(Math.PI * between(progress, 0, 0.44)) * -0.3 + Math.sin(Math.PI * between(progress, 0.6, 1)) * 0.2;
    panel.rotation.set(-lean.y * 0.08 * sway * back, turn + (lean.x * 0.16 * sway + Math.sin(clock * 0.5) * 0.03) * back, turn * 0.12);
    const cropped = crop * between(back, 0, 0.45);
    size.set(5 * camera.aspect, 5 * (1 - cropped));
    plane.scale.set(size.x, size.y, 1);
    // The cut happens at the bottom, the picture itself moves to the middle.
    screen.uniforms.uCrop.value = cropped;
    screen.uniforms.uAspect.value = camera.aspect / (1 - cropped);
    screen.uniforms.uRadius.value = 0.09 * clamp01(back * 6);

    const shown = between(back, 0.02, 0.4);
    rows.forEach(({ mesh, way, uniforms }) => {
      mesh.visible = shown > 0;
      uniforms.uOpacity.value = shown;
      uniforms.uOffset.value = way * (clock * 0.02 + progress * 0.7);
    });

    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    // The window opens once the picture is there and runs smoothly.
    if (first) {
      calm = loaded && elapsed < 0.035 ? calm + 1 : 0;
      if (calm > 3 || now > 6000) {
        first = false;
        onReady();
      }
    }
  };

  const observer = new ResizeObserver(() => {
    resize();
    // A new size empties the canvas, so it is filled again before anybody sees it.
    if (!first) render(0);
  });
  observer.observe(canvas);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerout", onPointerOut, { passive: true });
  window.addEventListener("loader:open", onOpen);
  resize();
  film.loadPoster();
  figure.load(() => {
    loaded = true;
    // The footer and the two profiles need the finished figure. The loading screen hides the short pause this takes.
    void figure.cut();
  });
  let stop: (() => void) | undefined;
  let removed = false;
  void Promise.all([figure.warm(), renderer.compileAsync(scene, camera)]).then(() => {
    if (!removed) stop = runFrames(canvas, render, () => film.pause());
  });

  return () => {
    removed = true;
    stop?.();
    observer.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("pointerout", onPointerOut);
    window.removeEventListener("loader:open", onOpen);
    figure.dispose();
    film.dispose();
    for (const { lettering, mesh } of rows) [lettering.texture, mesh.material].forEach((item) => item.dispose());
    [blank, unit, screen].forEach((item) => item.dispose());
    renderer.dispose();
  };
}
