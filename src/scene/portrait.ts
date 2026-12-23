import {
  Color, DataTexture, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, MathUtils, Mesh, OrthographicCamera, PlaneGeometry, RedFormat, Scene, ShaderMaterial,
  SRGBColorSpace, Texture, Vector2, Vector4, type WebGLRenderer, WebGLRenderTarget,
} from "three";
import type { Portrait as Settings, Theme } from "@/content";
import { createHeadphones } from "./headphones";
import type { Picture } from "./panel";
import { portraitFragment, trailFragment } from "./portrait-shaders";
import { cutout } from "./cutout";
import { passVertex } from "./shaders";

type Options = { renderer: WebGLRenderer; settings: Settings; theme: Theme; blank: Texture | null; small: boolean; still: boolean };

/** Blurs the outline of the figure until it looks like a soft volume. */
function volumeOf(image: HTMLImageElement): DataTexture {
  const width = 144;
  const height = Math.round((width * image.naturalHeight) / image.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  const outline = Float32Array.from({ length: width * height }, (_, i) => data[i * 4 + 3] / 255);
  const blur = (source: Float32Array, radius: number) => {
    let from = source;
    for (const [stepX, stepY] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
      const to = new Float32Array(from.length);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let sum = 0;
          for (let k = -radius; k <= radius; k++) {
            const sx = MathUtils.clamp(x + k * stepX, 0, width - 1);
            const sy = MathUtils.clamp(y + k * stepY, 0, height - 1);
            sum += from[sy * width + sx];
          }
          to[y * width + x] = sum / (radius * 2 + 1);
        }
      }
      from = to;
    }
    return from;
  };
  const near = blur(outline, 2);
  const far = blur(outline, 8);
  const values = new Uint8Array(width * height);
  // Textures start at the bottom row, canvases at the top one.
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) values[(height - 1 - y) * width + x] = 255 * (near[y * width + x] * 0.4 + far[y * width + x] * 0.6);
  const texture = new DataTexture(values, width, height, RedFormat);
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

/** The opening picture. It is drawn into a texture that first fills the window and then hangs in the hall as a screen. */
export class Portrait {
  readonly picture: Picture;
  /** 0 = raw, 1 = finished. */
  finish = 0;
  ready = false;
  private target: WebGLRenderTarget;
  private solid: WebGLRenderTarget;
  private ghost: WebGLRenderTarget;
  private trails: [WebGLRenderTarget, WebGLRenderTarget];
  private phones: ReturnType<typeof createHeadphones>;
  private stage = new Scene();
  private view = new OrthographicCamera(-1, 1, 1, -1, -20, 20);
  private flat = new Scene();
  private flatView = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: Mesh;
  private paper: ShaderMaterial;
  private paint: ShaderMaterial;
  private photo: Texture | null = null;
  private volume: Texture | null = null;
  private aspect = 1;
  private brush = new Vector2(-1, -1);
  private aim: Vector2 | null = null;
  private lean = new Vector2();
  private pointer = new Vector2();
  private demo = -1;
  private touched = false;
  private time = 0;
  private drawnPhones = false;
  private gone = false;
  private window = [4, 4, 1] as [number, number, number];

  constructor(private options: Options) {
    const { renderer, settings, theme, blank, small } = options;
    const samples = small ? 2 : 4;
    this.target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
    this.solid = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
    this.ghost = new WebGLRenderTarget(4, 4, { samples });
    const trail = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, format: RedFormat, depthBuffer: false });
    this.trails = [trail(), trail()];
    this.picture = { texture: this.target.texture, info: new Vector4(1, 0, 1, 0) };

    this.phones = createHeadphones(renderer, settings.headphones, { accent: theme.colors.accent, shell: theme.colors.paper });
    this.stage.add(this.phones.rig);
    const [pitch, yaw, roll] = settings.headphones.turn.map(MathUtils.degToRad);
    this.phones.rig.rotation.set(pitch, yaw, roll, "ZXY");
    this.phones.rig.scale.setScalar(settings.headphones.size);
    this.phones.rig.position.set(settings.headphones.at[0] * settings.aspect, settings.headphones.at[1], 0);

    this.paint = new ShaderMaterial({
      vertexShader: passVertex, fragmentShader: trailFragment, depthTest: false, depthWrite: false,
      uniforms: { uLast: { value: null }, uStroke: { value: new Vector4() }, uRadius: { value: 0 }, uAspect: { value: 1 }, uDelta: { value: 0 }, uTime: { value: 0 } },
    });
    this.paper = new ShaderMaterial({
      vertexShader: passVertex, fragmentShader: portraitFragment, depthTest: false, depthWrite: false,
      uniforms: {
        uPhoto: { value: blank }, uVolume: { value: blank }, uSolid: { value: this.solid.texture }, uGhost: { value: this.ghost.texture }, uTrail: { value: null },
        uRect: { value: new Vector4(0, 0, 1, 1) }, uLean: { value: this.lean }, uAspect: { value: 1 }, uFinish: { value: 0 }, uFade: { value: 0 }, uTime: { value: 0 }, uReady: { value: 0 }, uCut: { value: 0 },
        uPaper: { value: new Color(theme.colors.paper) }, uInk: { value: new Color(theme.colors.background) }, uAccent: { value: new Color(theme.colors.accent) },
      },
    });
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.paper);
    this.quad.frustumCulled = false;
    this.flat.add(this.quad);
  }

  /** Prepares all programs on the graphics card without holding up the page. */
  async warm() {
    const { renderer } = this.options;
    const prepare = (into: WebGLRenderTarget, scene: Scene, camera: OrthographicCamera) => {
      renderer.setRenderTarget(into);
      const done = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      return done;
    };
    await prepare(this.solid, this.stage, this.view);
    this.phones.show(true);
    const ghost = prepare(this.ghost, this.stage, this.view);
    this.phones.show(false);
    await ghost;
    this.quad.material = this.paint;
    const paint = prepare(this.trails[0], this.flat, this.flatView);
    this.quad.material = this.paper;
    await Promise.all([paint, prepare(this.target, this.flat, this.flatView)]);
  }

  load(done: () => void) {
    const { settings, renderer } = this.options;
    const image = new Image();
    image.src = settings.src;
    image
      .decode()
      .then(() => {
        if (this.gone) return;
        const photo = new Texture(image);
        photo.colorSpace = SRGBColorSpace;
        photo.minFilter = LinearMipmapLinearFilter;
        photo.anisotropy = 4;
        photo.needsUpdate = true;
        renderer.initTexture(photo);
        this.photo = photo;
        this.volume = volumeOf(image);
        this.paper.uniforms.uPhoto.value = photo;
        this.paper.uniforms.uVolume.value = this.volume;
        this.paper.uniforms.uReady.value = 1;
        this.ready = true;
      })
      .catch(() => {})
      .finally(done);
  }

  resize(width: number, height: number, aspect: number) {
    const { settings } = this.options;
    this.window = [width, height, aspect];
    this.aspect = aspect;
    this.picture.info.x = aspect;
    this.target.setSize(width, height);
    this.solid.setSize(width, height);
    this.ghost.setSize(width, height);
    const small = Math.max(96, Math.round(256 * Math.min(1, aspect)));
    this.trails.forEach((trail) => trail.setSize(small, Math.round(small / aspect)));

    // The head stays in the middle of the window, whatever its shape.
    const tall = aspect < 0.85;
    const high = tall ? settings.phone.height : settings.height;
    const wide = (high * settings.aspect) / aspect;
    const rect = this.paper.uniforms.uRect.value as Vector4;
    rect.set(0.5 - settings.centre * wide, tall ? settings.phone.bottom : 0, wide, high);
    this.paper.uniforms.uFade.value = tall ? settings.phone.bottom : 0;
    this.paper.uniforms.uAspect.value = this.paint.uniforms.uAspect.value = aspect;
    this.frame(rect);
  }

  /** Lines the headphones up with the photo. */
  private frame(rect: Vector4) {
    const { settings } = this.options;
    this.view.left = (-rect.x / rect.z) * settings.aspect;
    this.view.right = ((1 - rect.x) / rect.z) * settings.aspect;
    this.view.bottom = -rect.y / rect.w;
    this.view.top = (1 - rect.y) / rect.w;
    this.view.updateProjectionMatrix();
    this.drawnPhones = false;
  }

  /** x and y from 0 to 1, starting at the bottom left. null when the pointer has left. */
  point(x: number, y: number) {
    this.touched = true;
    this.demo = -1;
    this.pointer.set(x * 2 - 1, y * 2 - 1);
    if (!this.aim) this.brush.set(x, y);
    this.aim = (this.aim ?? new Vector2()).set(x, y);
  }
  release() {
    this.aim = null;
  }

  /** Paints one stroke by itself, so everybody finds out that the picture reacts. */
  invite() {
    if (!this.touched && !this.options.still) this.demo = 0;
  }
  get resting() {
    return this.demo < 0 && !this.aim;
  }

  private demoAt(t: number) {
    const { headphones, aspect } = this.options.settings;
    const rect = this.paper.uniforms.uRect.value as Vector4;
    const x = rect.x + headphones.at[0] * rect.z;
    const y = rect.y + headphones.at[1] * rect.w;
    const reach = ((headphones.size * rect.w * aspect) / this.aspect) * 1.9;
    const angle = Math.PI * 1.05 - t * Math.PI * 2.1;
    return new Vector2(x + Math.cos(angle) * reach * (1.15 - t * 0.35), y + Math.sin(angle) * headphones.size * rect.w * 1.25 + 0.03);
  }

  render(delta: number, live: boolean) {
    const { renderer, small, still } = this.options;
    this.time += still ? 0 : delta;
    const { uniforms: paint } = this.paint;
    const { uniforms: paper } = this.paper;

    // ---- where the brush is
    let goal = live ? this.aim : null;
    if (this.demo >= 0) {
      this.demo += delta / 2.3;
      if (this.demo >= 1 || !live) this.demo = -1;
      else {
        goal = this.demoAt(this.demo);
        if (this.demo < delta) this.brush.copy(goal);
      }
    }
    const stroke = paint.uStroke.value as Vector4;
    stroke.x = this.brush.x;
    stroke.y = this.brush.y;
    if (goal) this.brush.lerp(goal, 1 - Math.exp(-delta * 13));
    stroke.z = this.brush.x;
    stroke.w = this.brush.y;
    const speed = Math.hypot((stroke.z - stroke.x) * this.aspect, stroke.w - stroke.y) / Math.max(delta, 0.001);
    const size = small ? 0.1 : 0.125;
    paint.uRadius.value = goal ? size * MathUtils.smoothstep(speed, 0.01, 0.5) : 0;
    paint.uDelta.value = delta;
    paint.uTime.value = paper.uTime.value = this.time;
    this.lean.lerp(this.pointer, 1 - Math.exp(-delta * 3));

    const before = renderer.getClearAlpha();
    renderer.setClearAlpha(0);
    this.quad.material = this.paint;
    paint.uLast.value = this.trails[0].texture;
    renderer.setRenderTarget(this.trails[1]);
    renderer.render(this.flat, this.flatView);
    this.trails.reverse();

    // ---- headphones: the solid ones only change with the window size
    const { rig, ghost } = this.phones;
    if (!this.drawnPhones) {
      this.drawnPhones = true;
      renderer.setRenderTarget(this.solid);
      renderer.render(this.stage, this.view);
    }
    const [low, high] = [rig.position.y - rig.scale.y * 0.9, rig.position.y + rig.scale.y * 2.3];
    ghost.uniforms.uScan.value = still ? (low + high) / 2 : MathUtils.lerp(high, low, (this.time * 0.3) % 1.25);
    ghost.uniforms.uSize.value = rig.scale.y * 0.5;
    this.phones.show(true);
    renderer.setRenderTarget(this.ghost);
    renderer.render(this.stage, this.view);
    this.phones.show(false);

    this.quad.material = this.paper;
    paper.uTrail.value = this.trails[0].texture;
    paper.uFinish.value = this.finish;
    renderer.setRenderTarget(this.target);
    renderer.render(this.flat, this.flatView);
    renderer.setClearAlpha(before);
  }

  /** Makes the finished figure on a transparent background. The band may stand out above the photo, so 10 % is free there. */
  async cut() {
    if (cutout.get() || !this.ready || this.gone) return;
    const { renderer, settings } = this.options;
    const { uniforms } = this.paper;
    const height = 1000;
    const width = Math.round(height * 0.9 * settings.aspect);
    const target = new WebGLRenderTarget(width, height, { depthBuffer: false });
    const rect = uniforms.uRect.value as Vector4;
    const keep = { rect: rect.clone(), aspect: uniforms.uAspect.value, fade: uniforms.uFade.value, lean: this.lean.clone(), alpha: renderer.getClearAlpha(), clear: renderer.autoClear, into: renderer.getRenderTarget() };

    rect.set(0, 0, 1, 0.9);
    this.frame(rect);
    this.solid.setSize(width, height);
    this.lean.set(0, 0);
    uniforms.uAspect.value = width / height;
    uniforms.uFade.value = 0;
    uniforms.uCut.value = 1;
    renderer.autoClear = true;
    renderer.setClearAlpha(0);
    renderer.setRenderTarget(this.solid);
    renderer.render(this.stage, this.view);
    this.quad.material = this.paper;
    uniforms.uTrail.value = this.trails[0].texture;
    renderer.setRenderTarget(target);
    renderer.render(this.flat, this.flatView);

    renderer.setRenderTarget(keep.into);
    renderer.setClearAlpha(keep.alpha);
    renderer.autoClear = keep.clear;
    uniforms.uCut.value = 0;
    uniforms.uAspect.value = keep.aspect;
    uniforms.uFade.value = keep.fade;
    rect.copy(keep.rect);
    this.lean.copy(keep.lean);
    this.solid.setSize(this.window[0], this.window[1]);
    this.frame(rect);
    this.drawnPhones = false;

    const pixels = new Uint8Array(width * height * 4);
    await renderer.readRenderTargetPixelsAsync(target, 0, 0, width, height, pixels);
    target.dispose();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    const image = context.createImageData(width, height);
    for (let y = 0; y < height; y++) image.data.set(pixels.subarray((height - 1 - y) * width * 4, (height - y) * width * 4), y * width * 4);
    context.putImageData(image, 0, 0);
    canvas.toBlob((blob) => blob && !cutout.get() && cutout.set(URL.createObjectURL(blob)), "image/webp", 0.92);
  }

  dispose() {
    this.gone = true;
    this.phones.dispose();
    for (const item of [this.target, this.solid, this.ghost, ...this.trails, this.paper, this.paint, this.quad.geometry, this.photo, this.volume]) item?.dispose();
  }
}
