// The card index: thin plates fanned around a ring, each one a résumé line.
// All motion lives in the vertex shader, so the CPU only updates uniforms.

export const vertexShader = /* glsl */ `
uniform float uCount, uTime, uOpen, uSpin, uPick, uPickAmount, uEnergy;
varying vec3 vNormal, vView;
varying vec2 vUv;
varying float vGlow, vFace, vId, vDepth;

const float TAU = 6.2831853;
const float RADIUS = 1.5;
const vec3 CARD = vec3(1.36, 0.64, 0.014);

void main() {
  float id = float(gl_InstanceID);
  float t = id / uCount;
  float base = t * TAU;

  // Angular distance to the queried card, wrapped to -PI..PI.
  float d = base - uPick;
  d -= TAU * floor(d / TAU + 0.5);
  float near = exp(-d * d * 34.0) * uPickAmount;
  vGlow = (1.0 - smoothstep(0.35, 0.8, abs(d) * uCount / TAU)) * uPickAmount;

  // Neighbours part to make room; the deck fans open from a single stack.
  float angle = (base + d * near * 1.5) * uOpen + uSpin;
  vec3 radial = vec3(cos(angle), sin(angle), 0.0);
  vec3 tangent = vec3(-sin(angle), cos(angle), 0.0);
  vec3 axis = vec3(0.0, 0.0, 1.0);

  // Three half-turns of twist close seamlessly because a card looks the same upside down.
  float roll = 1.5 * base * uOpen + uTime * 0.22 + sin(base * 2.0 + uTime * 0.35) * 0.4 + sin(base * 5.0 - uTime * 2.0) * uEnergy;
  vec3 u = radial * cos(roll) + axis * sin(roll);
  vec3 v = axis * cos(roll) - radial * sin(roll);

  vec3 p = position * CARD;
  vec3 world = radial * (RADIUS + near * 0.42) + u * p.x + v * p.y + tangent * (p.z + (t - 0.5) * 1.8 * (1.0 - uOpen));

  // Bow the face normals slightly so each plate carries a gradient instead of a flat tone.
  vFace = abs(normal.z);
  vec3 n = u * normal.x + v * normal.y + tangent * normal.z + (u * position.x * 0.42 + v * position.y * 0.3) * vFace;

  vec4 mv = modelViewMatrix * vec4(world, 1.0);
  vNormal = normalMatrix * n;
  vView = -mv.xyz;
  vDepth = -(modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z + mv.z;
  vUv = uv;
  vId = id;
  gl_Position = projectionMatrix * mv;
}
`;

export const fragmentShader = /* glsl */ `
uniform float uTheme;
uniform vec3 uMark;
varying vec3 vNormal, vView;
varying vec2 vUv;
varying float vGlow, vFace, vId, vDepth;

float hash(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }

// Studio lighting: one large key softbox, a side strip and a low rim.
float studio(vec3 r) {
  float key = smoothstep(0.55, 0.98, dot(r, normalize(vec3(-0.45, 0.75, 0.55))));
  float strip = smoothstep(0.16, 0.02, abs(r.x - 0.62)) * smoothstep(-0.7, 0.3, r.y);
  float rim = smoothstep(0.2, 0.0, abs(r.y + 0.55)) * 0.45;
  return key * 0.95 + strip * 0.8 + rim;
}

// Ruled lines of "text" on every card, faded out before they can alias.
float print(vec2 uv, float id) {
  float y = uv.y * 8.0;
  float row = floor(y);
  float len = 0.08 + 0.84 * (0.4 + 0.6 * hash(id * 7.0 + row * 13.0));
  float ink = step(0.3, fract(y)) * step(fract(y), 0.62) * step(0.08, uv.x) * step(uv.x, len) * step(0.5, row) * step(row, 6.5);
  return ink * (1.0 - smoothstep(0.15, 0.45, fwidth(y)));
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  if (dot(n, v) < 0.0) n = -n;
  float light = studio(reflect(-v, n));
  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);

  vec2 border = min(vUv, 1.0 - vUv) * vec2(1.36, 0.64);
  float e = min(border.x, border.y);
  float edge = (1.0 - smoothstep(0.0, max(fwidth(e) * 1.4, 0.006), e)) * vFace;
  float side = 1.0 - vFace;
  float ink = print(vUv, vId) * vFace;
  float shade = smoothstep(-2.4, 1.6, vDepth); // far side of the ring falls into shadow

  float d = 0.018 + light * (0.5 + 0.5 * fresnel) + fresnel * 0.1 + edge * 0.34 + side * 0.5 + ink * 0.09;
  vec3 dark = vec3(0.02) + d * mix(0.22, 1.0, shade) * vec3(0.97, 0.985, 1.0);

  float l = 0.97 - light * 0.5 - fresnel * 0.12 - edge * 0.5 - side * 0.55 - ink * 0.16;
  vec3 pale = mix(vec3(0.93), vec3(l), mix(0.35, 1.0, shade));

  vec3 color = mix(dark, pale, uTheme);
  vec3 lit = uMark * (0.86 + light * 0.2) * (1.0 - ink * 0.8);
  gl_FragColor = vec4(mix(color, lit, vGlow), 1.0);
}
`;
