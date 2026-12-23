// Everything in the hall is lit by the films: screens, the light around them, the wet
// floor, the dust in the air, and the final lens pass.

const noise = /* glsl */ `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float sum = 0.0, amp = 0.5;
    mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) { sum += amp * noise(p); p = turn * p * 2.03 + 17.1; amp *= 0.5; }
    return sum / 0.94;
  }
`;

// Video frames arrive gamma-encoded, posters are already linear.
const film = /* glsl */ `
  uniform sampler2D uMapA;
  uniform sampler2D uMapB;
  uniform vec4 uInfoA;     // aspect, is video, has picture, -
  uniform vec4 uInfoB;
  uniform float uMix;      // 0 = film A, 1 = film B
  uniform float uAspect;   // of the panel
  vec3 decode(vec3 c, float video) {
    vec3 linear = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
    return mix(c, linear, video);
  }
  vec2 cover(vec2 uv, float aspect) {
    vec2 s = aspect > uAspect ? vec2(uAspect / aspect, 1.0) : vec2(1.0, aspect / uAspect);
    return (uv - 0.5) * s + 0.5;
  }
  vec3 filmAt(vec2 uv, float lod) {
    vec3 a = decode(textureLod(uMapA, cover(uv, uInfoA.x), lod).rgb, uInfoA.y) * uInfoA.z;
    if (uMix < 0.001) return a;
    vec3 b = decode(textureLod(uMapB, cover(uv, uInfoB.x), lod).rgb, uInfoB.y) * uInfoB.z;
    return mix(a, b, uMix);
  }
`;

const fog = /* glsl */ `
  uniform float uFocus;    // distance of the thing the camera looks at
  float clearAir(float d) { return exp(-pow(max(0.0, d - uFocus - 0.5) * 0.15, 1.3)); }
`;

export const panelVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vDepth;
  varying float vHigh;
  void main() {
    vUv = uv;
    vHigh = (modelMatrix * vec4(position, 1.0)).y;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

export const screenFragment = /* glsl */ `
  uniform vec2 uSize;
  uniform float uRadius;
  uniform float uPower;    // 0 = switched off
  uniform float uPresence; // 0 = still out of sight
  varying vec2 vUv;
  varying float vDepth;
  ${film}
  ${fog}
  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = roundedBox(p, uSize * 0.5, uRadius);
    float aa = fwidth(d);
    float alpha = 1.0 - smoothstep(-aa, 0.0, d);
    alpha *= smoothstep(0.15, 1.5, vDepth);   // dissolves as the camera passes through
    alpha *= uPresence;
    if (alpha < 0.004) discard;
    vec3 color = filmAt(vUv, max(0.0, log2(max(length(dFdx(vUv)), length(dFdy(vUv))) * 900.0)));
    // A lamp is brighter in the middle than at the edges.
    color *= 1.16 - 0.34 * dot(vUv - 0.5, vUv - 0.5) * 2.0;
    // White graphics would blind the room, so only the brightest parts are held back.
    color /= 1.0 + 0.42 * smoothstep(0.45, 1.0, dot(color, vec3(0.2126, 0.7152, 0.0722)));
    color = color * uPower + 0.006;
    color *= mix(0.05, 1.0, clearAir(vDepth));
    gl_FragColor = vec4(color, alpha);
  }
`;

/** Lit haze around a screen: the film itself, blurred until only its colours are left. */
export const haloFragment = /* glsl */ `
  uniform vec2 uSize;      // of the screen
  uniform vec2 uSpread;    // of this plane
  uniform float uPower;
  uniform float uHaze;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;
  varying float vHigh;
  ${noise}
  ${film}
  ${fog}
  void main() {
    vec2 p = (vUv - 0.5) * uSpread;
    vec2 q = abs(p) - uSize * 0.5;
    float d = length(max(q, 0.0));
    float reach = min(uSpread.x - uSize.x, uSpread.y - uSize.y) * 0.5;
    float glow = pow(max(0.0, 1.0 - d / reach), 3.0);
    vec2 uv = clamp(p / uSize + 0.5, 0.04, 0.96);
    vec3 color = mix(filmAt(uv, 5.0), filmAt(vec2(0.5), 7.0), 0.45);
    float smoke = 0.55 + 0.9 * fbm(p * 0.35 + vec2(uTime * 0.05, -uTime * 0.03));
    color /= 1.0 + 1.6 * dot(color, vec3(0.2126, 0.7152, 0.0722));
    color *= glow * smoke * uHaze * max(0.0, uPower - 0.2) * 0.62;
    color *= mix(0.02, 1.0, clearAir(vDepth)) * smoothstep(0.8, 5.0, vDepth);
    color *= mix(0.4, 1.0, smoothstep(0.0, 2.6, vHigh));   // no hard line where the wall of light meets the floor
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const floorVertex = /* glsl */ `
  varying vec3 vWorld;
  varying float vDepth;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 view = viewMatrix * world;
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

/** Wet concrete: puddles mirror the films, the rest smears them towards you. */
export const floorFragment = /* glsl */ `
  uniform sampler2D uMirror;
  uniform vec2 uResolution;
  uniform vec3 uColor;
  uniform float uReflection;
  uniform float uLevels;
  uniform float uTime;
  varying vec3 vWorld;
  varying float vDepth;
  ${noise}
  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec2 ground = vWorld.xz;
    float wet = smoothstep(0.36, 0.62, fbm(ground * 0.42 + 3.7));
    float grain = fbm(ground * vec2(7.0, 5.0));
    vec2 ripple = vec2(noise(ground * 2.6 + uTime * 0.22) - 0.5, noise(ground * 2.1 - uTime * 0.18 + 9.0) - 0.5);
    float rough = mix(1.0, 0.16, wet) * (0.75 + 0.5 * grain);
    uv += ripple * vec2(0.010, 0.022) * mix(1.0, 0.5, wet);

    // Rough ground stretches a reflection along the line of sight.
    vec3 light = vec3(0.0);
    float total = 0.0;
    for (int i = -4; i <= 4; i++) {
      float t = float(i) / 4.0;
      float w = exp(-t * t * 2.2);
      light += textureLod(uMirror, uv + vec2(0.0, t * 0.085 * rough), rough * (uLevels - 4.5) + abs(t)).rgb * w;
      total += w;
    }
    light /= total;
    vec3 eye = normalize(cameraPosition - vWorld);
    float fresnel = 0.24 + 0.76 * pow(1.0 - max(eye.y, 0.0), 3.0);
    vec3 color = light * fresnel * mix(0.42, 0.95, wet) * uReflection;
    color += uColor * (0.25 + 0.4 * grain) * exp(-vDepth * 0.06);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Letters and the light blade. */
export const textFragment = /* glsl */ `
  uniform sampler2D uText;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    float alpha = texture2D(uText, vUv).a * uOpacity * smoothstep(0.4, 3.0, vDepth);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export const bladeFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    float x = abs(vUv.x - 0.5) * 2.0;
    float core = smoothstep(0.045, 0.02, x);
    float glow = pow(1.0 - x, 5.0) * 0.2;
    float ends = smoothstep(1.0, 0.72, vUv.y);
    gl_FragColor = vec4(uColor * (core * 1.5 + glow) * ends * uOpacity, 1.0);
  }
`;

export const dustVertex = /* glsl */ `
  uniform vec3 uCamera;
  uniform float uTime;
  uniform float uPixel;
  uniform vec3 uBox;
  attribute float aSeed;
  varying float vLight;
  ${film}
  varying vec3 vColor;
  void main() {
    vec3 p = position * uBox;
    p += vec3(sin(uTime * 0.11 + aSeed * 40.0), uTime * 0.045 * (0.4 + aSeed), cos(uTime * 0.09 + aSeed * 70.0)) * vec3(0.5, 1.0, 0.5);
    p.xz = mod(p.xz - uCamera.xz + uBox.xz * 0.5, uBox.xz) - uBox.xz * 0.5;
    p.z -= uBox.z * 0.42;
    p.y = mod(p.y, uBox.y);
    vec4 view = viewMatrix * vec4(p.x + uCamera.x, p.y, p.z + uCamera.z, 1.0);
    float d = -view.z;
    vLight = smoothstep(0.6, 3.0, d) * smoothstep(uBox.z * 0.8, 4.0, d) * (0.25 + 0.75 * aSeed);
    vColor = filmAt(vec2(0.5), 7.0) * 1.6 + 0.02;
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(uPixel * (0.6 + aSeed * 1.5) * 16.0 / d, 1.0, 22.0);
  }
`;

export const dustFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vLight;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 1.7);
    gl_FragColor = vec4(vColor * a * vLight * uOpacity, 1.0);
  }
`;

export const passVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/** Beams: the picture smeared away from the lamp, twice, at quarter size. */
export const beamsFragment = /* glsl */ `
  uniform sampler2D uSource;
  uniform vec2 uCentre;
  uniform float uLength;
  uniform float uThreshold;
  varying vec2 vUv;
  void main() {
    vec2 stride = (uCentre - vUv) * uLength / 20.0;
    vec2 uv = vUv;
    vec3 sum = vec3(0.0);
    float weight = 1.0, total = 0.0;
    for (int i = 0; i < 20; i++) {
      vec4 s = texture2D(uSource, uv);
      vec3 c = min(s.rgb, vec3(4.0)) * min(s.a, 1.0);   // letters carry no light, see stage.ts
      float l = max(c.r, max(c.g, c.b));
      sum += c * smoothstep(uThreshold, uThreshold + 0.55, l) * weight;
      total += weight;
      weight *= 0.955;
      uv += stride;
    }
    gl_FragColor = vec4(sum / total, 1.0);
  }
`;

export const lensFragment = /* glsl */ `
  uniform sampler2D uScene;
  uniform sampler2D uBeams;
  uniform sampler2D uPortrait;
  uniform float uDirect;   // 1 = the portrait fills the window
  uniform vec3 uBackground;
  uniform float uHaze;
  uniform float uGrain;
  uniform float uLight;
  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  void main() {
    vec2 c = vUv - 0.5;
    vec2 shift = c * dot(c, c) * 0.008;
    vec3 color = vec3(texture2D(uScene, vUv + shift).r, texture2D(uScene, vUv).g, texture2D(uScene, vUv - shift).b);
    float bright = max(color.r, max(color.g, color.b));
    vec3 beams = texture2D(uBeams, vUv).rgb;
    beams /= 1.0 + 0.9 * dot(beams, vec3(0.2126, 0.7152, 0.0722));
    color += beams * uHaze * 0.85 * (1.0 - 0.8 * smoothstep(0.1, 0.75, bright));
    color *= 1.0 - dot(c, c) * 0.75;
    color *= uLight;
    // Highlights roll off instead of clipping; the rest of the film keeps its grade.
    vec3 over = max(color - 0.72, 0.0);
    color = min(color, vec3(0.72)) + 0.28 * (1.0 - exp(-over / 0.28));
    color = uBackground + color * (1.0 - uBackground);
    if (uDirect > 0.0) color = mix(color, min(textureLod(uPortrait, vUv, 0.0).rgb, 1.0), uDirect);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
    float n = hash(floor(vUv * uResolution) + fract(uTime) * 61.0) - 0.5;
    gl_FragColor.rgb += n * uGrain * (0.35 + 0.65 * (1.0 - abs(gl_FragColor.g * 2.0 - 1.0)));
  }
`;
