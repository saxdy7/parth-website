import { AdditiveBlending, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, type Texture, Vector2, Vector4 } from "three";
import { haloFragment, panelVertex, screenFragment } from "./shaders";

/** Anything a screen can show: a film, the countdown or the empty slate. */
export type Picture = { texture: Texture; info: Vector4 };
export type Shared = { uFocus: { value: number }; uHaze: { value: number }; uTime: { value: number } };

const plane = new PlaneGeometry(1, 1);

/** One screen standing in the hall, with the haze it lights up. */
export class Panel {
  readonly group = new Group();
  readonly size = new Vector2();
  power = 1;
  /** Screens further down the hall stay invisible until you get closer. */
  presence = 1;
  /** true lets the screen change shape to fit the film it shows. */
  flexible = false;
  picture: Picture;
  private next: Picture | null = null;
  private screen: ShaderMaterial;
  private halo: ShaderMaterial;
  private haloMesh: Mesh;
  private screenMesh: Mesh;
  private height = 1;
  private aspect = 1;

  constructor(picture: Picture, blank: Texture, radius: number, shared: Shared) {
    this.picture = picture;
    const films = {
      uMapA: { value: blank }, uMapB: { value: blank },
      uInfoA: { value: picture.info }, uInfoB: { value: new Vector4(1, 0, 0, 0) },
      uMix: { value: 0 }, uAspect: { value: 1 }, uSize: { value: this.size }, uPower: { value: 1 },
      uFocus: shared.uFocus,
    };
    this.screen = new ShaderMaterial({
      vertexShader: panelVertex, fragmentShader: screenFragment, transparent: true, side: DoubleSide,
      uniforms: { ...films, uRadius: { value: radius }, uPresence: { value: 1 } },
    });
    this.halo = new ShaderMaterial({
      vertexShader: panelVertex, fragmentShader: haloFragment, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
      uniforms: { ...films, uSpread: { value: new Vector2() }, uHaze: shared.uHaze, uTime: shared.uTime },
    });
    this.screenMesh = new Mesh(plane, this.screen);
    this.haloMesh = new Mesh(plane, this.halo);
    this.haloMesh.position.z = -0.12;
    this.haloMesh.renderOrder = -1;
    this.group.add(this.screenMesh, this.haloMesh);
  }

  resize(height: number, aspect: number) {
    this.height = height;
    this.aspect = aspect;
    this.apply(aspect);
  }

  private apply(aspect: number) {
    // Tall films stay a little taller than wide ones, so both feel equally large.
    const height = this.flexible ? this.height / Math.pow(Math.max(aspect, 0.5), 0.45) : this.height;
    this.size.set(height * aspect, height);
    const spread = Math.max(5, height * 1.6);
    this.screenMesh.scale.set(this.size.x, this.size.y, 1);
    this.haloMesh.scale.set(this.size.x + spread, this.size.y + spread, 1);
    this.halo.uniforms.uSpread.value.set(this.size.x + spread, this.size.y + spread);
    this.screen.uniforms.uAspect.value = aspect;
    this.halo.uniforms.uAspect.value = aspect;
  }

  show(picture: Picture) {
    if (picture === (this.next ?? this.picture)) return;
    if (this.next) this.settle();
    this.next = picture;
    this.setMix(0);
    this.screen.uniforms.uInfoB.value = picture.info;
    this.halo.uniforms.uInfoB.value = picture.info;
  }

  private settle() {
    if (!this.next) return;
    this.picture = this.next;
    this.next = null;
    this.setMix(0);
    this.screen.uniforms.uInfoA.value = this.picture.info;
    this.halo.uniforms.uInfoA.value = this.picture.info;
  }

  private setMix(value: number) {
    this.screen.uniforms.uMix.value = value;
    this.halo.uniforms.uMix.value = value;
  }

  /** The films on screen right now. */
  get showing(): Picture[] {
    return this.next ? [this.picture, this.next] : [this.picture];
  }

  update(delta: number, instant: boolean) {
    const { uniforms } = this.screen;
    if (this.next && this.next.info.z > 0) {
      const mix = instant ? 1 : Math.min(1, uniforms.uMix.value + delta / 0.45);
      if (mix >= 1) this.settle();
      else this.setMix(mix);
    }
    if (this.flexible) {
      const target = (this.next ?? this.picture).info.x;
      this.aspect += (target - this.aspect) * (instant ? 1 : 1 - Math.exp(-delta * 7));
      this.apply(this.aspect);
    }
    for (const { uniforms: u } of [this.screen, this.halo]) {
      u.uMapA.value = this.picture.texture;
      if (this.next) u.uMapB.value = this.next.texture;
      u.uPower.value = this.power;
    }
    uniforms.uPresence.value = this.presence;
    this.haloMesh.visible = this.power > 0.21;
  }

  dispose() {
    this.screen.dispose();
    this.halo.dispose();
  }
}
