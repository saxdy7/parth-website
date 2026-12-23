// The opening picture. "Raw" is the photo as flat camera footage on grey paper.
// "Finished" is the graded photo with the headphones on, in front of the accent colour.
// The mouse, and later the scroll, turn one into the other.

const noise = /* glsl */ `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;

/** Wet paint that follows the pointer, drifts a little and dries up. */
export const trailFragment = /* glsl */ `
  uniform sampler2D uLast;
  uniform vec4 uStroke;    // from x, y to x, y in window units
  uniform float uRadius;   // 0 = nothing painted in this frame
  uniform float uAspect;
  uniform float uDelta;
  uniform float uTime;
  varying vec2 vUv;
  ${noise}
  void main() {
    vec2 p = vUv * vec2(uAspect, 1.0);
    vec2 flow = vec2(noise(p * 3.1 + uTime * 0.3) - 0.5, noise(p * 3.1 + 40.0 - uTime * 0.26) - 0.5);
    float last = texture2D(uLast, vUv + flow * uDelta * 0.11).r;
    last = max(0.0, last - uDelta * mix(0.34, 0.95, smoothstep(0.75, 0.2, last)));
    vec2 a = uStroke.xy * vec2(uAspect, 1.0), b = uStroke.zw * vec2(uAspect, 1.0);
    vec2 along = b - a;
    float h = clamp(dot(p - a, along) / max(dot(along, along), 1e-6), 0.0, 1.0);
    float d = length(p - a - along * h) / max(uRadius, 1e-4);
    float paint = uRadius > 0.0 ? 1.0 - smoothstep(0.25, 1.25, d) : 0.0;
    gl_FragColor = vec4(max(last, paint), 0.0, 0.0, 1.0);
  }
`;

export const portraitFragment = /* glsl */ `
  uniform sampler2D uPhoto;
  uniform sampler2D uVolume;    // soft height of the figure, made from its outline
  uniform sampler2D uSolid;     // headphones
  uniform sampler2D uGhost;     // their outline
  uniform sampler2D uTrail;
  uniform vec4 uRect;           // where the photo is in the window: x, y, width, height
  uniform vec2 uLean;
  uniform float uAspect;
  uniform float uFinish;        // 0 = raw, 1 = finished everywhere
  uniform float uFade;          // on phones: where the photo starts. It dissolves into the paper there
  uniform float uTime;
  uniform float uReady;
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform vec3 uAccent;
  varying vec2 vUv;
  ${noise}

  vec3 toGamma(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
  vec3 toLinear(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }

  // Speed curves from the edit, redrawn all the time.
  float curves(vec2 p) {
    float bend = 0.0;
    for (int i = 0; i < 3; i++) {
      float f = float(i);
      float x = clamp((p.x - 0.1 - f * 0.42 + 0.12 * sin(uTime * 0.13 + f * 2.1)) / (0.5 + 0.12 * f), 0.0, 1.0);
      bend += (x * x * x * (x * (x * 6.0 - 15.0) + 10.0)) * (0.62 - 0.3 * mod(f, 2.0) * 2.0);
    }
    float field = (p.y - bend * 0.55 + 0.16 * noise(p * 1.3 + uTime * 0.05)) * 7.5 + uTime * 0.05;
    float line = abs(fract(field) - 0.5);
    float width = fwidth(field);
    return 1.0 - smoothstep(width * 0.55, width * 1.35, 0.5 - line);
  }

  void main() {
    vec2 uv = (vUv - uRect.xy) / uRect.zw;
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float volume = texture2D(uVolume, clamp(uv, 0.0, 1.0)).r * inside;
    vec2 shift = uLean * (volume - 0.35) * 0.014;
    vec4 photo = texture2D(uPhoto, clamp(uv + shift, 0.0, 1.0));
    photo.a *= inside * uReady;
    vec2 at = vUv + shift * uRect.zw;

    // ---- how finished is this spot
    vec2 p = vUv * vec2(uAspect, 1.0);
    float wet = texture2D(uTrail, vUv).r + (noise(p * 5.0 + uTime * 0.35) - 0.5) * 0.16;
    float edge = fwidth(wet) + 0.004;
    float painted = smoothstep(0.42 - edge, 0.42 + edge, wet);
    float head = -0.02 + uFinish * 1.04;               // a playhead passes from left to right
    float scrubbed = 1.0 - smoothstep(head - 0.0012, head + 0.0012, vUv.x);
    float done = max(painted, scrubbed);

    // ---- paper
    vec3 raw = toGamma(uPaper);
    raw = mix(raw, toGamma(uInk), curves(p) * 0.13);
    raw *= 1.0 - 0.10 * dot(vUv - 0.5, vUv - 0.5) * 2.0;
    vec3 finished = toGamma(uAccent);
    finished *= 1.05 - 0.42 * dot(vUv - vec2(0.42, 0.62), vUv - vec2(0.42, 0.62));

    // ---- figure
    vec3 c = toGamma(photo.rgb);
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    vec3 flat_ = mix(vec3(l), c, 0.30) * 0.60 + vec3(0.205, 0.215, 0.215);
    vec3 graded = mix(vec3(l), c, 1.22);
    graded = mix(graded, graded * graded * (3.0 - 2.0 * graded), 0.62);
    // The coloured wall throws light on the outline.
    float gx = texture2D(uVolume, clamp(uv + vec2(0.012, 0.0), 0.0, 1.0)).r - texture2D(uVolume, clamp(uv - vec2(0.012, 0.0), 0.0, 1.0)).r;
    graded += toGamma(uAccent) * smoothstep(0.03, 0.22, abs(gx)) * (1.0 - volume) * 0.42;

    vec4 solid = texture2D(uSolid, at);
    float shade = textureLod(uSolid, at + vec2(-0.006 / uAspect, 0.012), 4.2).a;
    graded *= 1.0 - 0.55 * shade * (1.0 - solid.a);

    raw = mix(raw, flat_, photo.a);
    float outline = texture2D(uGhost, at).a * uReady;
    raw = mix(raw, mix(toGamma(uInk), vec3(1.0), photo.a * 0.92), clamp(outline, 0.0, 1.0) * 0.8);

    finished = mix(finished, graded, photo.a);
    vec3 phones = solid.a > 0.001 ? toGamma(solid.rgb / solid.a) : vec3(0.0);
    phones = phones / (1.0 + max(phones - 0.86, 0.0));
    finished = mix(finished, phones, solid.a * uReady);

    vec3 color = mix(raw, finished, done);
    // The rim of the wet paint catches the light.
    float rim = painted * (1.0 - smoothstep(0.42, 0.50, wet)) * (1.0 - scrubbed);
    color += rim * 0.10;
    float line = (1.0 - smoothstep(0.0011, 0.0022, abs(vUv.x - head))) * step(0.001, uFinish) * step(uFinish, 0.999);
    color = mix(color, vec3(1.0), line);
    if (uFade > 0.0) color = mix(toGamma(mix(uPaper, uAccent, scrubbed)), color, smoothstep(uFade + 0.008, uFade + 0.17, vUv.y));
    gl_FragColor = vec4(toLinear(color), 1.0);
  }
`;
