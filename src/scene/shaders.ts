// The flat things in the opening: the picture and the words behind it.

export const planeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** One or two films in a frame with round corners. */
export const pictureFragment = /* glsl */ `
  uniform sampler2D uMapA;
  uniform sampler2D uMapB;
  uniform vec4 uInfoA;     // aspect, is video, has picture, -
  uniform vec4 uInfoB;
  uniform float uMix;      // 0 = picture A, 1 = picture B
  uniform float uAspect;   // of the frame
  uniform float uCrop;     // how much of picture A is cut off at the bottom
  uniform vec2 uSize;
  uniform float uRadius;
  varying vec2 vUv;
  // Video frames arrive gamma-encoded, posters are already linear.
  vec3 decode(vec3 c, float video) {
    vec3 linear = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
    return mix(c, linear, video);
  }
  vec2 cover(vec2 uv, float aspect) {
    vec2 s = aspect > uAspect ? vec2(uAspect / aspect, 1.0) : vec2(1.0, aspect / uAspect);
    return (uv - 0.5) * s + 0.5;
  }
  void main() {
    vec2 q = abs((vUv - 0.5) * uSize) - uSize * 0.5 + uRadius;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    float alpha = uRadius > 0.0 ? 1.0 - smoothstep(-fwidth(d), 0.0, d) : 1.0;
    if (alpha < 0.004) discard;
    vec3 a = decode(texture2D(uMapA, vec2(vUv.x, mix(uCrop, 1.0, vUv.y))).rgb, uInfoA.y) * uInfoA.z;
    vec3 b = decode(texture2D(uMapB, cover(vUv, uInfoB.x)).rgb, uInfoB.y) * uInfoB.z;
    // The film pushes the portrait out from the bottom, with the curved edge of the menu.
    float edge = uMix * 1.35 - 0.3 * (vUv.x - 0.5) * (vUv.x - 0.5) * 4.0;
    float line = fwidth(vUv.y) * 1.5;
    vec3 color = mix(a, b, uMix >= 1.0 ? 1.0 : smoothstep(edge + line, edge, vUv.y) * step(0.0001, uMix));
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha);
    #include <colorspace_fragment>
  }
`;

export const textFragment = /* glsl */ `
  uniform sampler2D uText;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uRepeat;   // how often the words fit into the row
  uniform float uOffset;
  varying vec2 vUv;
  void main() {
    float alpha = texture2D(uText, vec2(vUv.x * uRepeat + uOffset, vUv.y)).a * uOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

export const passVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
