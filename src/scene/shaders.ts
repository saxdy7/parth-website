// One material for every screen: footage on a curved, rounded panel that can turn
// into an empty green screen and back.
//
// The noise functions are adapted from "Dissolve Transition" and the panel bend from
// "Curved Gallery", both by VividSites (vividsites.app/components, MIT-0 licence).

export const screenVertex = /* glsl */ `
  uniform vec2 uSize;
  uniform float uBend;
  uniform float uFlex;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec3 p = position;
    float x = p.x * uSize.x;
    if (abs(uBend) > 0.0001) {
      float angle = x * uBend;
      p.x = sin(angle) / uBend / uSize.x;
      p.z += (1.0 - cos(angle)) / uBend;
    }
    p.z -= sin(uv.y * 3.14159) * uFlex;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

export const screenFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uIsVideo;
  uniform vec2 uSize;
  uniform float uRadius;
  uniform float uKey;      // 0 = green screen, 1 = footage
  uniform float uSeed;
  uniform float uDim;      // 0 = full brightness, 1 = background colour
  uniform float uHover;
  uniform vec2 uFog;       // distance where fading starts and ends
  uniform vec3 uGreen;
  uniform vec3 uBackground;
  varying vec2 vUv;
  varying float vDepth;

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
  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  vec3 toLinear(vec3 c) {
    return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
  }

  // Lit green cloth with the small tracking crosses used on real sets.
  vec3 greenScreen(vec2 p) {
    float folds = fbm(vec2(p.x * 1.6 + uSeed * 9.0, p.y * 0.35 + uSeed));
    float light = 0.74 + 0.34 * smoothstep(-0.6, 0.6, p.y / uSize.y) + (folds - 0.5) * 0.3;
    vec3 c = uGreen * light;
    vec2 g = abs(p) - uSize * 0.32;
    float arm = min(uSize.x, uSize.y) * 0.045, w = arm * 0.2;
    float mark = max(step(abs(g.x), w) * step(abs(g.y), arm), step(abs(g.y), w) * step(abs(g.x), arm));
    return mix(c, c * 0.42, mark);
  }

  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = roundedBox(p, uSize * 0.5, uRadius);
    float aa = fwidth(d);
    float alpha = 1.0 - smoothstep(-aa, 0.0, d);
    if (alpha < 0.01) discard;

    vec2 uv = (vUv - 0.5) * (1.0 - uHover * 0.05) + 0.5;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;
    vec3 footage = texture2D(uMap, uv).rgb;
    footage = mix(footage, toLinear(footage), uIsVideo);

    float key = uKey * uHasMap;
    vec3 color;
    if (key > 0.999) {
      color = footage;
    } else {
      // The key spreads from one corner with a ragged edge and leaves green spill behind.
      float field = fbm(p * 1.5 + uSeed * 20.0) * 0.62 + (vUv.x * 0.6 + (1.0 - vUv.y) * 0.4) * 0.38;
      float edge = field - key * 1.12 + 0.06;
      vec3 green = greenScreen(p);
      vec3 spill = mix(footage, vec3(dot(footage, vec3(0.3, 0.6, 0.1))) * uGreen * 2.2, smoothstep(-0.14, 0.0, edge) * 0.8);
      color = mix(spill, green, smoothstep(-0.012, 0.012, edge));
    }

    if (!gl_FrontFacing) color *= 0.22;
    color += smoothstep(-0.03, 0.0, d) * (0.035 + uHover * 0.14);
    color = mix(color, uBackground, smoothstep(uFog.x, uFog.y, vDepth) * 0.92);
    color = mix(color, uBackground, uDim);
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;
