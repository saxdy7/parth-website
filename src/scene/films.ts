import { LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, Texture, Vector4, VideoTexture } from "three";

export type Source = { poster: string; video: string; aspect: number };

/** A poster that turns into moving footage when somebody looks at it. */
export class Film {
  readonly info: Vector4;
  texture: Texture;
  /** Set every frame by the stage; films nobody asks for are paused. */
  wanted = false;
  private poster: Texture | null = null;
  private element: HTMLVideoElement | null = null;
  private video: VideoTexture | null = null;
  private asked = false;
  private gone = false;

  constructor(private source: Source, private blank: Texture, private moving: boolean, private anisotropy: number, private upload: (texture: Texture) => void) {
    this.info = new Vector4(source.aspect, 0, 0, 0);
    this.texture = blank;
  }

  get ready() {
    return this.info.z > 0;
  }
  get playing() {
    return this.info.y > 0;
  }

  loadPoster(done?: () => void) {
    if (this.asked) return done?.();
    this.asked = true;
    // Decoded and sent to the graphics card before it is needed, so scrolling stays smooth.
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = this.source.poster;
    image
      .decode()
      .then(() => {
        if (this.gone) return;
        const texture = new Texture(image);
        texture.colorSpace = SRGBColorSpace;
        texture.minFilter = LinearMipmapLinearFilter;
        texture.anisotropy = this.anisotropy;
        texture.needsUpdate = true;
        this.upload(texture);
        this.poster = texture;
        if (!this.playing) {
          this.texture = texture;
          this.info.z = 1;
        }
      })
      .catch(() => {})
      .finally(done);
  }

  /** Creates the video element and starts downloading. */
  prepare() {
    if (!this.moving) return;
    if (!this.element) {
      const element = document.createElement("video");
      element.muted = true;
      element.loop = true;
      element.playsInline = true;
      element.preload = "auto";
      element.crossOrigin = "anonymous";
      element.src = this.source.video;
      const video = new VideoTexture(element);
      video.colorSpace = SRGBColorSpace;
      video.generateMipmaps = true;
      video.minFilter = LinearMipmapLinearFilter;
      video.magFilter = LinearFilter;
      video.anisotropy = this.anisotropy;
      element.addEventListener("timeupdate", () => {
        if (this.playing || element.currentTime === 0) return;
        this.texture = video;
        this.info.y = 1;
        this.info.z = 1;
      });
      this.element = element;
      this.video = video;
    }
  }

  play() {
    this.prepare();
    if (this.element?.paused) this.element.play().catch(() => {});
  }

  restart() {
    if (this.element) this.element.currentTime = 0;
  }

  pause() {
    if (this.element && !this.element.paused) this.element.pause();
  }

  dispose() {
    this.gone = true;
    this.pause();
    if (this.element) {
      this.element.removeAttribute("src");
      this.element.load();
    }
    this.video?.dispose();
    this.poster?.dispose();
    this.texture = this.blank;
  }
}
