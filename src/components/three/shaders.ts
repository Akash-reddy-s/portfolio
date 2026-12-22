// Everything in the 3D scenes is made of tiles in a photo studio, with a highlighter for whatever has been found.
// The card ring uses the thin metal plate below; the four systems use the bevelled tile further down.

export const fragmentShader = /* glsl */ `
uniform float uTheme;
uniform vec3 uMark;
varying vec3 vNormal, vView;
varying vec2 vUv, vDim;
varying float vGlow, vFace, vId, vShade, vPaper;

float hash(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }

// Studio lighting: one large key softbox, a side strip and a low rim.
float studio(vec3 r) {
  float key = smoothstep(0.55, 0.98, dot(r, normalize(vec3(-0.45, 0.75, 0.55))));
  float strip = smoothstep(0.16, 0.02, abs(r.x - 0.62)) * smoothstep(-0.7, 0.3, r.y);
  float rim = smoothstep(0.2, 0.0, abs(r.y + 0.55)) * 0.45;
  return key * 0.95 + strip * 0.8 + rim;
}

// Ruled lines of "text", faded out before they can alias.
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
  float facing = max(dot(n, v), 0.0);
  float fresnel = pow(1.0 - facing, 3.0);

  vec2 border = min(vUv, 1.0 - vUv) * vDim;
  float e = min(border.x, border.y);
  float edge = (1.0 - smoothstep(0.0, max(fwidth(e) * 1.4, 0.004), e)) * vFace;
  float side = 1.0 - vFace;
  float ink = print(vUv, vId) * vFace;

  float d = 0.018 + light * (0.5 + 0.5 * fresnel) + fresnel * 0.1 + edge * 0.34 + side * 0.5 + ink * 0.09;
  d += vPaper * (0.55 + 0.45 * n.z);
  vec3 dark = vec3(0.02) + d * mix(0.22, 1.0, vShade) * vec3(0.97, 0.985, 1.0);

  float l = 0.97 - light * 0.5 - fresnel * 0.12 - edge * 0.5 - side * 0.55 - ink * 0.16 - vPaper * 0.8;
  vec3 pale = mix(vec3(0.93), vec3(l), mix(0.35, 1.0, vShade));

  vec3 color = mix(dark, pale, uTheme);
  vec3 lit = uMark * (0.62 + 0.3 * n.y + 0.14 * facing + light * 0.2) * (1.0 - ink * 0.8);
  gl_FragColor = vec4(mix(color, lit, vGlow), 1.0);
}
`;

const varyings = /* glsl */ `
varying vec3 vNormal, vView;
varying vec2 vUv, vDim;
varying float vGlow, vFace, vId, vShade, vPaper; // vPaper: how much a tile reads as print
const float TAU = 6.2831853;
`;

// ---------------------------------------------------------------------------------------------
// Hero and Contact: the card index. Thin plates fanned around a ring, each one a résumé line.
// ---------------------------------------------------------------------------------------------
export const ringVertexShader = /* glsl */ `
uniform float uCount, uTime, uOpen, uSpin, uPick, uPickAmount, uEnergy, uBurst;
${varyings}
const float RADIUS = 1.5;
const vec3 CARD = vec3(1.36, 0.64, 0.014);

float hash1(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }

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
  roll += uBurst * (hash1(id + 3.0) - 0.5) * 7.0;
  vec3 u = radial * cos(roll) + axis * sin(roll);
  vec3 v = axis * cos(roll) - radial * sin(roll);

  vec3 p = position * CARD;
  vec3 world = radial * (RADIUS + near * 0.42) + u * p.x + v * p.y + tangent * (p.z + (t - 0.5) * 1.8 * (1.0 - uOpen));
  world += uBurst * (radial * (0.5 + 1.7 * hash1(id)) + axis * (hash1(id + 9.0) - 0.4) * 4.5);

  // Bow the face normals slightly so each plate carries a gradient instead of a flat tone.
  vFace = abs(normal.z);
  vec3 n = u * normal.x + v * normal.y + tangent * normal.z + (u * position.x * 0.42 + v * position.y * 0.3) * vFace;

  vec4 mv = modelViewMatrix * vec4(world, 1.0);
  vNormal = normalMatrix * n;
  vView = -mv.xyz;
  vShade = smoothstep(-2.4, 1.6, mv.z - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z);
  vUv = uv;
  vDim = CARD.xy;
  vPaper = 0.0;
  vId = id;
  gl_Position = projectionMatrix * mv;
}
`;

// ---------------------------------------------------------------------------------------------
// Work: one swarm of tiles that rebuilds itself into each project.
// Every function below answers "where is tile N at loop phase L?" for one system.
// ---------------------------------------------------------------------------------------------
const tileVaryings = /* glsl */ `
varying vec3 vNormal, vView, vLocal; // vLocal: position on the tile, -0.5 to 0.5
varying vec4 vSunAt;
varying float vGlow, vTone, vKind, vId, vShade;
const float TAU = 6.2831853;

// The picture in the document: a sun over two ridges. Returns brightness, and how far each layer stands proud.
vec2 picture(vec2 p) {
  float far = 0.43 + 0.15 * sin(p.x * 5.2 + 0.7) + 0.04 * sin(p.x * 15.0);
  float near = 0.23 + 0.12 * sin(p.x * 4.1 + 3.3) + 0.03 * sin(p.x * 11.0);
  if (p.y < near) return vec2(0.08, 1.0);
  if (p.y < far) return vec2(0.5 + 0.5 * (p.y - near), 0.6);
  if (distance(p, vec2(0.7, 0.74)) < 0.14) return vec2(1.0, 0.3);
  return vec2(0.16 + 0.3 * p.y * p.y, 0.0);
}
`;

export const tileFragmentShader = /* glsl */ `
precision highp sampler2DShadow;
uniform float uTheme;
uniform vec3 uMark;
uniform sampler2DShadow uShadow;
${tileVaryings}
const vec3 SUN = vec3(-0.4197, 0.6995, 0.5783);

float hash(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }

// What the tile reflects: a large softbox overhead, a strip light to the right and a low rim. Rougher tiles see it blurred.
float studio(vec3 r, float rough) {
  float key = smoothstep(0.72 - rough, 0.94 + rough * 0.06, dot(r, SUN));
  float strip = smoothstep(0.12 + rough * 0.5, 0.0, abs(r.x - 0.66)) * smoothstep(-0.7, 0.4, r.y);
  float rim = smoothstep(0.12 + rough * 0.4, 0.0, abs(r.y + 0.55));
  return key + strip * 0.7 + rim * 0.35;
}

// x: direct light with a soft edge. y: a wider look at the same map, which darkens crowded corners.
vec2 sunlight() {
#ifdef SHADOW_TAPS
  vec3 at = vSunAt.xyz * 0.5 + 0.5;
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * TAU;
  vec2 lit = vec2(0.0);
  for (int i = 0; i < SHADOW_TAPS; i++) {
    float a = float(i) * 2.39996 + turn, r = sqrt((float(i) + 0.5) / float(SHADOW_TAPS));
    vec2 d = vec2(cos(a), sin(a)) * r;
    lit += vec2(texture(uShadow, vec3(at.xy + d * 0.0028, at.z)), texture(uShadow, vec3(at.xy + d * 0.014, at.z)));
  }
  return lit / float(SHADOW_TAPS);
#else
  return vec2(1.0);
#endif
}

// What is printed on a passage: 1 text, 2 a table, 3 a picture. Fades out before it can shimmer.
float printed(vec2 uv) {
  float fine = 1.0 - smoothstep(0.12, 0.3, fwidth(uv.y) * 4.0);
  vec2 inside = step(vec2(0.09, 0.12), uv) * step(uv, vec2(0.91, 0.88));
  float on = inside.x * inside.y * fine;
  vec2 p = (uv - vec2(0.09, 0.12)) / vec2(0.82, 0.76);
  if (vKind < 1.5) {
    float y = (1.0 - p.y) * 4.0, row = floor(y);
    float len = row < 0.5 ? 0.55 : row > 2.5 ? 0.35 + 0.4 * hash(vId) : 0.86 + 0.14 * hash(vId + row);
    return on * step(0.18, fract(y)) * step(fract(y), 0.66) * step(p.x, len) * (row < 0.5 ? 1.0 : 0.6);
  }
  if (vKind < 2.5) {
    vec2 c = fract(p * vec2(3.0, 4.0));
    return on * step(0.1, c.x) * step(0.16, c.y) * (p.y > 0.75 ? 0.95 : 0.34);
  }
  return on * picture(p).x;
}

// Kind 4 is a building; its height travels in the fraction, so every floor is the same size.
float windows() {
  vec2 p = vec2((abs(vLocal.z) > 0.499 ? vLocal.x : vLocal.z) + 0.5, (vLocal.y + 0.5) * fract(vKind) / 0.052);
  p.x = (p.x - 0.1) / 0.8 * 3.0;
  vec2 c = fract(p), cell = floor(p);
  float pane = step(0.2, c.x) * step(c.x, 0.8) * step(0.3, c.y) * step(c.y, 0.75) * step(0.0, p.x) * step(p.x, 3.0) * step(0.5, cell.y);
  float on = step(0.6, hash(vId * 3.0 + cell.x * 17.0 + cell.y * 5.0 + step(0.499, abs(vLocal.z)) * 31.0));
  return pane * (0.1 + 0.65 * on) * step(abs(vLocal.y), 0.498) * (1.0 - smoothstep(0.35, 0.7, fwidth(p.y)));
}

void main() {
  vec3 n = normalize(vNormal), v = normalize(vView);
  float facing = max(dot(n, v), 0.0);
  float ink = vKind > 3.5 ? windows() : vKind > 0.5 && abs(vLocal.z) > 0.499 ? printed(vLocal.xy + 0.5) : 0.0;
  float tone = mix(vTone, 1.0, ink);

  // Tone runs from bare tile to print: graphite to chalk on dark, porcelain to ink on light.
  float albedo = mix(mix(0.03, 0.8, tone), mix(0.84, 0.045, tone), uTheme);
  float rough = mix(0.3, 0.7, tone);
  float mirror = mix(mix(0.2, 0.04, tone), 0.05, uTheme);
  mirror += (1.0 - mirror) * pow(1.0 - facing, 5.0) * (1.0 - rough);

  vec2 lit = sunlight();
  float sun = max(dot(n, SUN), 0.0) * lit.x;
  float sky = (0.3 + 0.2 * n.y + 0.12 * n.z) * mix(0.45, 1.0, lit.y);
  float reflected = studio(reflect(-v, n), rough) * mirror * mix(0.35, 1.0, lit.x);

  float dark = albedo * (sky + sun * 1.15) + reflected;
  float pale = albedo * (sky * 0.9 + 0.3 + sun * 0.62) + reflected * 0.6;
  vec3 color = mix(pow(dark, 0.4545) * mix(0.3, 1.0, vShade) * vec3(0.975, 0.985, 1.0), mix(vec3(0.94), vec3(pow(pale, 0.4545)), mix(0.45, 1.0, vShade)), uTheme);

  vec3 found = uMark * (0.5 + 0.55 * sky + 0.42 * sun) * (1.0 - ink * 0.82) + reflected * 0.25;
  gl_FragColor = vec4(mix(color, found, vGlow), 1.0);
}
`;

export const systemsVertexShader = /* glsl */ `
uniform float uCount, uTime, uStage, uLoop, uPulse, uQuery, uSpin, uTheme, uModelFrom, uModelTo, uModelMix, uPointerOn, uBevel;
uniform vec2 uPointer;
uniform mat4 uSun;
${tileVaryings}

struct Pose { vec3 p; vec3 s; mat3 r; float g; };
float tone = 0.0; // 0 bare tile, 1 print
float kind = 0.0; // what is printed on it, see printed()

vec4 hash4(float n) {
  vec4 q = fract(vec4(n) * vec4(0.1031, 0.1030, 0.0973, 0.1099));
  q += dot(q, q.wzxy + 33.33);
  return fract((q.xxyz + q.yzzw) * q.zywx);
}
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotZ(float a) { float c = cos(a), s = sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
float span(float a, float b, float x) { return smoothstep(a, b, x); }
float during(float a, float b, float x) { return smoothstep(a, a + 0.04, x) * (1.0 - smoothstep(b - 0.04, b, x)); }
vec3 ball(vec4 h) {
  float a = h.x * TAU, z = h.y * 2.0 - 1.0;
  return vec3(cos(a) * sqrt(1.0 - z * z), z, sin(a) * sqrt(1.0 - z * z)) * pow(h.z, 0.4);
}
const Pose HIDDEN = Pose(vec3(0.0), vec3(0.0), mat3(1.0), 0.0);

// A turn that faces along n, and a blend between two turns.
mat3 facing(vec3 n) { return rotY(atan(n.x, n.z)) * rotX(-asin(clamp(n.y, -1.0, 1.0))); }
mat3 blend(mat3 a, mat3 b, float t) {
  vec3 z = normalize(mix(a[2], b[2], t));
  vec3 y = normalize(cross(z, mix(a[0], b[0], t)));
  return mat3(cross(y, z), y, z);
}
// Point k of m, spread evenly over a sphere.
vec3 onSphere(float k, float m) {
  float z = 1.0 - 2.0 * (k + 0.5) / m, a = k * 2.39996;
  return vec3(cos(a) * sqrt(1.0 - z * z), z, sin(a) * sqrt(1.0 - z * z));
}
// A line of set type: centre and width of word n out of m, with uneven word lengths and an even space between.
vec2 word(float n, float m, float width, float seed) {
  float a = (n + 0.5 * (hash4(seed + n).x - 0.5) * step(0.5, n)) / m;
  float b = (n + 1.0 + 0.5 * (hash4(seed + n + 1.0).x - 0.5) * step(n, m - 1.5)) / m;
  return vec2((a + b) * 0.5 - 0.5, b - a) * width - vec2(0.0, 0.02);
}

// 0. The loose swarm: a slow galaxy before anything is built.
Pose galaxy(float id, vec4 h) {
  float f = id / uCount;
  float r = 0.42 + 1.95 * sqrt(f);
  float a = id * 2.39996 + uTime * 0.32 / r;
  vec3 p = vec3(cos(a) * r, sin(a * 2.0 + uTime * 0.5) * 0.16 * r + (h.x - 0.5) * 0.3, sin(a) * r);
  mat3 view = rotX(0.62) * rotZ(-0.2);
  float ripple = sin(r * 4.2 - uTime * 0.9 + sin(a) * 1.3);
  tone = 0.05 + 0.1 * h.z;
  kind = 1.0 + step(0.62, h.z) + step(0.82, h.z);
  return Pose(view * p + vec3(0.25, 0.0, 0.0), vec3(0.14, 0.094, 0.014) * (0.55 + 0.6 * h.y), view * rotY(1.5708 - a) * rotX(-1.05 + 0.5 * ripple + 0.25 * h.y), step(0.985, h.w));
}

// 1. RAG: a page of words, a picture and a table is scanned. Its passages fly into a globe of vectors, a question
// lights the closest few, and they are set into an answer that points back at the lines it came from.
Pose rag(float id, vec4 h) {
  mat3 tilt = rotY(0.5) * rotX(-0.05), face = rotY(-0.4) * rotX(0.07);
  const vec3 PAGE = vec3(-1.64, 0.0, 0.0), PANEL = vec3(1.7, 0.02, 0.1);
  float reading = during(0.0, 0.25, uLoop);
  float closing = 1.0 - span(0.965, 0.995, uLoop);
  float scanY = mix(1.12, -1.12, uLoop / 0.24);
  float cited = span(0.88, 0.93, uLoop) * closing;

  if (id < 3.0) return Pose(PAGE + tilt * vec3(0.045 * id, -0.04 * id, -0.024 - 0.07 * id), vec3(1.44, 2.08, 0.026), tilt * rotZ(-0.022 * id), 0.0);
  id -= 3.0;
  if (id < 1.0) return Pose(PAGE + tilt * vec3(0.0, scanY, 0.13), vec3(1.6, 0.013, 0.013) * reading, tilt, 1.0);
  id -= 1.0;

  if (id < 772.0) {
    vec3 at, size;
    float mark = 0.0;
    if (id < 10.0) { // title
      float row = floor(id / 5.0), n = mod(id, 5.0);
      vec2 w = word(n, 5.0, 1.22, 40.0 + row * 9.0);
      at = vec3(w.x, 0.87 - row * 0.115, 0.0);
      size = vec3(w.y, 0.076, 0.03) * step(n + row * 2.0, 4.5);
      tone = 1.0;
    } else if (id < 50.0) { // introduction
      id -= 10.0;
      float row = floor(id / 10.0), n = mod(id, 10.0);
      vec2 w = word(n, 10.0, 1.22, 70.0 + row * 13.0);
      at = vec3(w.x, 0.615 - row * 0.058, 0.0);
      size = vec3(w.y, 0.026, 0.016) * step(n + step(2.5, row) * 4.0, 9.5);
      tone = 0.6;
    } else if (id < 140.0) { // two columns
      id -= 50.0;
      float side = floor(id / 45.0), row = floor(mod(id, 45.0) / 5.0), n = mod(id, 5.0);
      vec2 w = word(n, 5.0, 0.57, 130.0 + row * 7.0 + side * 80.0);
      at = vec3(w.x + mix(-0.325, 0.325, side), -0.365 - row * 0.066, 0.0);
      size = vec3(w.y, 0.026, 0.016) * step(n + step(7.5, row) * 2.0, 4.5);
      tone = 0.6;
      mark = side * step(2.5, row) * step(row, 4.5);
    } else if (id < 196.0) { // table
      id -= 140.0;
      float cell = mod(id, 28.0), row = floor(cell / 4.0), n = mod(cell, 4.0), text = step(27.5, id);
      at = vec3(0.325 + (n - 1.5) * 0.1435, 0.297 - row * 0.083, text * 0.016);
      float head = step(row, 0.5);
      size = mix(vec3(0.137, 0.0765, 0.018), vec3(0.045 + 0.05 * hash4(id).x, 0.018, 0.012), text);
      at.x -= text * (0.052 - size.x * 0.5);
      tone = mix(mix(0.05 + 0.06 * mod(row, 2.0), 0.8, head), mix(0.75, uTheme * 0.1, head), text);
    } else { // picture, one tile per pixel
      id -= 196.0;
      vec2 px = vec2(mod(id, 24.0), floor(id / 24.0));
      vec2 look = picture((px + 0.5) / 24.0);
      size = vec3(0.0236, 0.0236, 0.016 + 0.055 * look.y);
      at = vec3((px - 11.5) * 0.0239 + vec2(-0.325, 0.048), 0.0);
      tone = mix(look.x, 1.0 - look.x, uTheme);
    }
    float scan = exp(-pow((at.y - scanY) * 11.0, 2.0)) * reading;
    at.z += size.z * 0.5 + scan * 0.075;
    return Pose(PAGE + tilt * at, size, tilt, max(smoothstep(0.45, 0.85, scan), mark * cited));
  }
  id -= 772.0;
  if (id < 1.0) { // a caret waits on the answer card until a question is typed
    float typed = clamp((uLoop - 0.43) / 0.075, 0.0, 1.0);
    return Pose(PANEL + face * vec3(mix(-0.4, 0.3, typed), 0.415, 0.012), vec3(0.014, 0.075, 0.014) * step(0.4, fract(uTime * 1.1)) * (1.0 - step(0.53, uLoop)), face, 1.0);
  }
  id -= 1.0;

  // The answer card, and what gets written on it.
  if (id < 1.0) return Pose(PANEL + face * vec3(0.0, 0.0, -0.013), vec3(1.0, 1.12, 0.026), face, 0.0);
  id -= 1.0;
  if (id < 35.0) {
    vec3 at, size;
    float start, glow = 0.0;
    if (id < 4.0) { // the question
      vec2 w = word(id, 4.0, 0.66, 300.0 + mod(uQuery, 7.0) * 5.0);
      at = vec3(w.x - 0.09, 0.415, 0.0);
      size = vec3(w.y, 0.044, 0.022);
      start = 0.43 + id * 0.018;
      tone = 1.0;
    } else if (id < 28.0) { // the answer
      id -= 4.0;
      float row = floor(id / 6.0), n = mod(id, 6.0);
      vec2 w = word(n, 6.0, 0.84, 330.0 + row * 11.0 + mod(uQuery, 7.0) * 50.0);
      at = vec3(w.x, 0.2 - row * 0.105, 0.012 * step(row, 1.5));
      size = vec3(w.y, 0.036, 0.018) * step(n + step(2.5, row) * 3.0, 5.5);
      start = 0.735 + row * 0.03 + n * 0.005;
      tone = row < 1.5 ? uTheme : 0.7; // dark ink on the highlighter in both themes
    } else if (id < 30.0) { // highlighter
      id -= 28.0;
      at = vec3(0.0, 0.2 - id * 0.105, 0.0);
      size = vec3(0.89, 0.078, 0.012);
      start = 0.72 + id * 0.03;
      glow = 1.0;
    } else if (id < 31.0) { // the source, as a tab
      at = vec3(-0.235, -0.4, 0.0);
      size = vec3(0.42, 0.1, 0.02);
      start = 0.85;
      tone = 0.12;
    } else {
      id -= 31.0;
      vec2 w = word(id, 4.0, 0.36, 520.0);
      at = vec3(w.x - 0.235, -0.4, 0.02);
      size = vec3(w.y, 0.026, 0.012);
      start = 0.86;
      tone = 0.85;
    }
    float on = span(start, start + 0.035, uLoop) * closing;
    at.x -= size.x * 0.5 * (1.0 - on); // written from the left
    at.z += size.z * 0.5;
    return Pose(PANEL + face * at, size * vec3(on, step(0.001, on), step(0.001, on)), face, glow);
  }
  id -= 35.0;

  // The globe turns with the loop, so whatever answers question N is always facing us when it is asked.
  const float TURN = 1.3;
  const vec3 GLOBE = vec3(0.05, 0.0, 0.0);
  vec3 asked = normalize(vec3(0.42, 0.42 * cos(uQuery * 2.1), 0.8));
  vec3 q = asked * rotY(TURN * (uQuery + 0.74));
  mat3 spin = rotY(TURN * uSpin);

  if (id < 44.0) { // the citation, drawn from the answer back to the page
    float u = (id + 0.5) / 44.0;
    vec3 a = PANEL + face * vec3(-0.235, -0.47, 0.03), b = PAGE + tilt * vec3(0.66, -0.6, 0.03);
    vec3 c = vec3(0.1, -1.95, 0.9);
    vec3 p = mix(mix(a, c, u), mix(c, b, u), u), d = mix(c - a, b - c, u);
    float on = span(0.86 + u * 0.05, 0.875 + u * 0.05, uLoop) * closing;
    return Pose(p, vec3(0.042, 0.011, 0.011) * on, rotZ(atan(d.y, d.x)), 1.0);
  }
  id -= 44.0;
  if (id < 1.0) { // the question on its way to the globe
    float u = span(0.5, 0.57, uLoop);
    vec3 p = mix(PANEL + face * vec3(-0.45, 0.415, 0.06), GLOBE + spin * q * 1.02, u) + vec3(0.0, 0.25, 0.45) * sin(u * 3.1416);
    return Pose(p, vec3(0.085) * during(0.48, 0.585, uLoop), rotY(uTime * 3.0) * rotX(0.8), 1.0);
  }
  id -= 1.0;
  if (id < 7.0) { // the passages it found, on their way to the answer
    float at = 0.645 + id * 0.011, u = span(at, at + 0.09, uLoop);
    vec3 n = normalize(q + (h.xyz - 0.5) * 0.55);
    vec3 to = PANEL + face * vec3((h.x - 0.5) * 0.5, 0.2 - mod(id, 2.0) * 0.105, 0.04);
    vec3 p = mix(GLOBE + spin * n * 1.08, to, u) + vec3(0.0, 0.3 * (h.y - 0.2), 0.75) * sin(u * 3.1416);
    kind = 1.0;
    return Pose(p, mix(vec3(0.17, 0.12, 0.014), vec3(0.3, 0.07, 0.01), u) * during(at - 0.03, at + 0.11, uLoop), blend(facing(spin * n), face, u), 1.0);
  }
  id -= 7.0;

  if (id < 90.0) { // the core
    vec3 n = spin * onSphere(id, 90.0);
    return Pose(GLOBE + n * (0.3 + 0.03 * sin(uTime * 1.4 + id)), vec3(0.052, 0.036, 0.012), facing(n), 0.0);
  }
  id -= 90.0;
  if (id < 250.0) { // the passages, one shell of them
    vec3 n = onSphere(id, 250.0);
    float reach = acos(clamp(dot(n, q), -1.0, 1.0));
    float wave = exp(-pow((reach - (uLoop - 0.565) * 24.0) * 8.0, 2.0)) * during(0.55, 0.7, uLoop);
    float hit = (1.0 - span(0.4, 0.46, reach)) * span(0.57, 0.61, uLoop) * closing;
    kind = 1.0 + step(0.62, h.w) + step(0.82, h.w);
    tone = 0.07;

    vec3 facingOut = spin * n;
    vec3 home = GLOBE + facingOut * (0.92 + 0.04 * sin(n.x * 5.0 + n.y * 4.0) + 0.13 * hit + 0.05 * wave);
    // Two in five arrive from the page on every loop, each from the part of the page that looks like it.
    float fresh = step(h.x, 0.4);
    float at = 0.25 + h.y * 0.19, u = mix(1.0, span(at, at + 0.15, uLoop), fresh);
    vec3 slot = kind < 1.5 ? vec3((h.z - 0.5) * 0.9, -0.4 - 0.45 * h.x / 0.4, 0.06) : vec3(kind < 2.5 ? 0.325 : -0.325, 0.05 + (h.z - 0.5) * 0.4, 0.09);
    vec3 p = mix(PAGE + tilt * slot, home, u) + vec3(0.0, (h.z - 0.4) * 1.1, 0.8) * sin(u * 3.1416) * fresh;
    float shown = mix(1.0, span(at - 0.03, at, uLoop) * closing, fresh);
    vec3 s = mix(vec3(0.27, 0.16, 0.014), vec3(0.17, 0.118, 0.014), u) * shown * (1.0 + 0.16 * hit);
    return Pose(p, s, blend(tilt, facing(facingOut), u), max(hit, smoothstep(0.35, 0.9, wave)));
  }
  id -= 250.0;

  // Dust: loose vectors inside the globe, and a stream of them leaving the page while it is being split.
  tone = 0.5;
  if (h.w < 0.55) return Pose(GLOBE + spin * ball(h) * 0.84, vec3(0.009 + 0.012 * h.w), spin, 0.0);
  float u = fract(h.z + uTime * 0.14), lane = h.x - 0.5;
  vec3 p = mix(PAGE + tilt * vec3(h.x * 1.2 - 0.6, h.y * 1.8 - 0.9, 0.1), GLOBE + normalize(vec3(-0.9, h.y - 0.5, lane)) * 0.86, u);
  p += vec3(0.0, lane * 0.3, 0.3 + 0.4 * h.y) * sin(u * 3.1416);
  return Pose(p, vec3(0.03, 0.01, 0.01) * sin(u * 3.1416) * during(0.2, 0.5, uLoop), rotY(-0.3) * rotZ(lane), step(0.9, h.w));
}

// 2. Agent: a question fans out to sub-agents, they gather sources, weak ones fall, the report fills.
vec3 agentNode(float k) { return vec3(-0.85, 1.32 - 0.88 * k, 0.45 * sin(k * 2.4)); }
vec3 sourceNode(float j) { return vec3(0.46 + 0.12 * sin(j * 2.7), 1.6 - 0.291 * j, 0.6 * cos(j * 1.9)); }
float accepted(float j) { return step(0.5, abs(mod(j, 4.0) - 1.0)); }
Pose agent(float id, vec4 h) {
  vec3 ask = vec3(-1.95, 0.0, 0.0);
  if (id < 170.0) {
    float z = 1.0 - 2.0 * (id + 0.5) / 170.0;
    float a = id * 2.39996 + uTime * 0.5;
    vec3 n = vec3(cos(a) * sqrt(1.0 - z * z), z, sin(a) * sqrt(1.0 - z * z));
    float beat = during(0.0, 0.22, uLoop);
    tone = 0.18;
    return Pose(ask + n * (0.32 + 0.07 * beat * (0.5 + 0.5 * sin(uTime * 9.0))), vec3(0.075, 0.05, 0.02), rotY(1.5708 - a) * rotX(-asin(z)), beat * step(h.x, 0.55));
  }
  id -= 170.0;
  if (id < 224.0) {
    float k = floor(id / 56.0);
    float a = mod(id, 56.0) / 56.0 * TAU + uTime * (0.8 + 0.2 * k);
    float on = span(0.14 + 0.03 * k, 0.2 + 0.03 * k, uLoop) * (1.0 - span(0.44, 0.5, uLoop));
    mat3 r = rotX(0.5 + k) * rotY(uTime * 0.4 + k) * rotZ(a);
    tone = 0.3;
    return Pose(agentNode(k) + r * vec3(0.19 + 0.05 * on, 0.0, 0.0), vec3(0.075, 0.014, 0.075), r, on);
  }
  id -= 224.0;
  if (id < 192.0) {
    float j = floor(id / 16.0);
    float layer = mod(id, 16.0);
    float ok = accepted(j);
    float fall = (1.0 - ok) * span(0.5, 0.66, uLoop) * (1.0 - span(0.96, 1.0, uLoop));
    float on = span(0.3 + 0.012 * j, 0.36 + 0.012 * j, uLoop) * (1.0 - span(0.92, 1.0, uLoop)) * ok * step(8.0, layer);
    tone = 0.25;
    vec3 p = sourceNode(j) + vec3(0.0, (layer - 7.5) * 0.0125, 0.0);
    p += vec3((h.x - 0.5) * 1.2, -1.6 - h.y, (h.z - 0.5)) * fall * fall;
    return Pose(p, vec3(0.2, 0.008, 0.15) * (1.0 - 0.8 * fall), rotX(0.35) * rotY(0.5 + j + uTime * 0.15 + layer * 0.05) * rotZ(fall * 6.0 * h.x), on);
  }
  id -= 192.0;
  if (id < 160.0) {
    vec2 c = vec2(mod(id, 10.0), floor(id / 10.0));
    float written = span(0.7 + c.y * 0.013 + c.x * 0.002, 0.74 + c.y * 0.013 + c.x * 0.002, uLoop) * (1.0 - span(0.97, 1.0, uLoop));
    float cite = step(7.5, c.x) * step(0.5, mod(c.y, 3.0) - 1.0);
    float ragged = step(c.x, 9.0 - 3.0 * step(0.6, hash4(c.y + 2.0).x) * (1.0 - cite));
    mat3 r = rotY(-0.5);
    vec3 slot = vec3((c.x - 4.5) * 0.112, (7.5 - c.y) * 0.13, (1.0 - written) * 0.9);
    vec3 s = vec3(0.112, mix(0.05, 0.095, cite), 0.02) * ragged * mix(0.0, 1.0, written);
    tone = 0.75 * written * (1.0 - cite);
    return Pose(vec3(1.66, 0.0, 0.0) + r * slot, s, r * rotX((1.0 - written) * 2.5), cite);
  }
  // Packets: the edges of the graph are made of traffic.
  float j = floor(h.y * 12.0);
  float k = floor(j / 3.0);
  float u = fract(h.z + uTime * 0.16);
  vec3 a, b;
  float busy;
  if (h.x < 0.24) { a = ask; b = agentNode(floor(h.y * 4.0)); busy = during(0.02, 0.3, uLoop); }
  else if (h.x < 0.62) { a = agentNode(k); b = sourceNode(j); busy = during(0.2, 0.52, uLoop); }
  else { a = sourceNode(j); b = vec3(1.66, (h.w - 0.5) * 1.7, 0.0); busy = during(0.62, 0.95, uLoop) * accepted(j); }
  float bend = u * u * (3.0 - 2.0 * u);
  tone = 0.35;
  vec3 p = vec3(mix(a.x, b.x, u), mix(a.y, b.y, bend), mix(a.z, b.z, bend));
  p += (hash4(id + 13.0).xyz - 0.5) * 0.05;
  float slope = (b.y - a.y) * 6.0 * u * (1.0 - u) / (b.x - a.x);
  float ends = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u);
  return Pose(p, vec3(0.05 + 0.05 * busy, 0.012 + 0.01 * busy, 0.012 + 0.01 * busy) * ends, rotZ(atan(slope)), busy * step(h.w, 0.7));
}

// 3. Food: a small town. Orders run along the streets; a new one sends a wave through the blocks.
Pose town(float id, vec4 h) {
  mat3 view = rotX(0.66) * rotY(0.72 + 0.12 * sin(uTime * 0.15));
  const float N = 21.0, U = 0.16;
  if (id < N * N) {
    vec2 g = vec2(mod(id, N), floor(id / N));
    vec2 at = (g - 10.0) * U;
    float road = max(step(mod(g.x, 5.0), 0.5), step(mod(g.y, 5.0), 0.5));
    float kitchen = step(0.9, hash4(id + 5.0).x) * (1.0 - road);
    float tall = 0.09 + 0.62 * pow(h.y, 2.2) * (1.0 - 0.55 * length(at) / 2.0);
    float high = mix(mix(tall, 0.26, kitchen), 0.012, road);
    float found = kitchen * max(during(0.0 + 0.1 * h.z, 0.3, uLoop), 0.0);
    float d = length(at - vec2(0.35, 0.35));
    float ring = exp(-pow((d - uPulse * 2.4) * 4.0, 2.0)) * exp(-uPulse * 1.1);
    float paid = exp(-pow((d - (uLoop - 0.55) * 14.0) * 4.0, 2.0)) * during(0.54, 0.8, uLoop);
    float hop = max(ring, paid * 0.7) * (1.0 - road * 0.6);
    high *= 1.0 + 0.5 * hop + 0.5 * found;
    tone = mix(0.03 + 0.05 * h.x, 0.0, road);
    kind = (1.0 - road) * (4.0 + min(high, 0.99));
    return Pose(view * vec3(at.x, high * 0.5 + hop * 0.24 - 0.12, at.y), vec3(U * mix(0.84, 1.0, road), high, U * mix(0.84, 1.0, road)), view, max(kitchen * max(found, 0.0), smoothstep(0.45, 0.9, ring) * (1.0 - road)));
  }
  id -= N * N;
  if (id < 480.0) {
    float n = floor(id / 10.0);
    float tail = mod(id, 10.0);
    vec4 o = hash4(n + 31.0);
    vec2 from = (floor(o.xy * 5.0) * 5.0 - 10.0) * U;
    vec2 to = (floor(o.zw * 5.0) * 5.0 - 10.0) * U;
    float u = fract(uTime * 0.11 + o.x + o.w) * 1.15 - tail * 0.011;
    float legX = abs(to.x - from.x), legY = abs(to.y - from.y), total = max(legX + legY, 0.001);
    float gone = clamp(u, 0.0, 1.0) * total;
    vec2 at = vec2(from.x + sign(to.x - from.x) * min(gone, legX), from.y + sign(to.y - from.y) * clamp(gone - legX, 0.0, legY));
    float live = step(0.0, u) * step(u, 1.0) * step(0.1, total);
    float hot = max(step(o.y, 0.3), during(0.26, 0.62, uLoop));
    return Pose(view * vec3(at.x, -0.07, at.y), vec3(0.062 - tail * 0.004) * live * mix(0.6, 1.0, hot), view, hot);
  }
  id -= 480.0;
  if (id < 150.0) {
    // Feedback lifts off the rooftops.
    float up = span(0.78 + h.y * 0.06, 1.0, uLoop);
    vec2 at = (h.xz - 0.5) * 3.3;
    float shown = smoothstep(0.0, 0.12, up) * (1.0 - smoothstep(0.6, 1.0, up));
    return Pose(view * vec3(at.x, 0.3 + up * 1.5, at.y), vec3(0.075) * shown, view * rotY(up * 5.0 + h.w * 6.0) * rotX(0.78), 1.0);
  }
  return HIDDEN;
}

// 4. Threat: the decision surface each model learns, with samples raining onto it.
float risk(vec2 x) {
  vec2 a = vec2(0.36, -0.28) + 0.07 * vec2(sin(uTime * 0.4), cos(uTime * 0.33));
  vec2 b = vec2(-0.45, 0.34) + 0.07 * vec2(cos(uTime * 0.37), sin(uTime * 0.45));
  return exp(-dot(x - a, x - a) * 6.0) + 0.85 * exp(-dot(x - b, x - b) * 9.0);
}
float surface(vec2 x, float m) {
  if (m < 0.5) return floor(clamp(risk((floor(x * 4.5) + 0.5) / 4.5), 0.0, 1.0) * 4.0 + 0.5) / 4.0; // axis-aligned votes
  if (m < 1.5) return risk(x);                                                                       // smooth kernel
  float v = risk(x + 0.09 * vec2(sin(x.y * 9.0 + uTime * 0.7), cos(x.x * 8.0 - uTime * 0.6)));        // bent, then squashed
  return 1.0 / (1.0 + exp(-11.0 * (v - 0.48)));
}
float learned(vec2 x) { return mix(surface(x, uModelFrom), surface(x, uModelTo), uModelMix); }
Pose threat(float id, vec4 h) {
  mat3 view = rotX(0.6) * rotY(0.6 + 0.14 * sin(uTime * 0.17));
  const float N = 31.0, W = 1.62;
  float trained = span(0.3, 0.6, uLoop) + (1.0 - span(0.0, 0.05, uLoop));
  if (id < N * N) {
    vec2 g = vec2(mod(id, N), floor(id / N));
    vec2 x = (g - 15.0) / 15.0;
    float noise = hash4(id + floor(uTime * 7.0) * 17.0).x;
    float settled = learned(x);
    float v = mix(0.12 + 0.3 * noise * during(0.28, 0.6, uLoop) + 0.25 * settled, settled, clamp(trained, 0.0, 1.0));
    float pick = max(exp(-pow((x.x - mix(-1.2, 1.2, uLoop / 0.15)) * 7.0, 2.0)), exp(-pow((x.y - mix(-1.2, 1.2, (uLoop - 0.13) / 0.15)) * 7.0, 2.0))) * (1.0 - step(0.3, uLoop));
    float ring = exp(-pow((length(x) - uPulse * 1.5) * 5.0, 2.0)) * exp(-uPulse * 1.4);
    float high = 0.05 + 0.92 * v;
    tone = 0.03 + 0.16 * v;
    return Pose(view * vec3(x.x * W, high * 0.5 - 0.35 + ring * 0.2, x.y * W), vec3(0.098, high, 0.098), view, max(smoothstep(0.5, 0.56, v) * clamp(trained, 0.0, 1.0), pick * 0.9));
  }
  vec2 x = h.xy * 1.9 - 0.95;
  float u = fract(h.z + uTime * (0.16 + 0.1 * h.w));
  float floorY = 0.62 * learned(x) + 0.05 * step(0.0, u);
  float bad = smoothstep(0.5, 0.56, learned(x));
  tone = 0.4;
  float y = mix(1.75, floorY - 0.2, u * u);
  float shown = smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.94, 1.0, u)) * step(h.w, 0.62);
  return Pose(view * vec3(x.x * W, y, x.y * W), vec3(0.036, 0.036 + 0.12 * u, 0.036) * shown, view, bad * smoothstep(0.35, 0.6, u));
}

Pose system(float which, float id, vec4 h) {
  if (which < 0.5) return galaxy(id, h);
  if (which < 1.5) return rag(id, h);
  if (which < 2.5) return agent(id, h);
  if (which < 3.5) return town(id, h);
  return threat(id, h);
}

void main() {
  float id = float(gl_InstanceID);
  vec4 h = hash4(id + 1.0);
  // Ids are shuffled between systems by the hash, so tiles cross the whole stage when they move.
  float stageFloor = floor(uStage);
  float t = fract(uStage);
  Pose o = system(stageFloor, id, h);
  vTone = tone;
  vKind = kind;
  float flight = 0.0;
  if (t > 0.0001) {
    tone = kind = 0.0;
    Pose b = system(stageFloor + 1.0, id, h);
    float e = smoothstep(0.0, 1.0, clamp((t - h.x * 0.45) / 0.55, 0.0, 1.0));
    flight = sin(e * 3.1416);
    vTone = mix(vTone, tone, e);
    if (e > 0.5) vKind = kind;
    o.p = mix(o.p, b.p, e);
    o.s = mix(o.s, b.s, e) + vec3(0.03, 0.018, 0.004) * flight * step(0.0001, max(o.s.x, b.s.x));
    o.r = e < 0.5 ? o.r : b.r;
    o.g = mix(o.g, b.g, e) * (1.0 - 0.6 * flight);
    // In transit the swarm swirls out toward the camera.
    float a = h.y * TAU + e * 4.0;
    o.p += vec3(cos(a) * 0.9, sin(a) * 0.7, 1.2 * h.z + 0.4) * flight;
    o.r = o.r * rotY(flight * (h.z - 0.5) * 9.0) * rotX(flight * (h.w - 0.5) * 9.0);
  }

  // The cursor parts the tiles and pulls them forward.
  vec2 away = o.p.xy - uPointer;
  float push = exp(-dot(away, away) * 9.0) * uPointerOn;
  o.p += vec3(away * push * 0.55, push * 0.4);

  // The bevel is a fixed width, capped so that thin tiles become rounded rather than pinched.
  float bevel = min(min(o.s.x, min(o.s.y, o.s.z)) * 0.42, uBevel);
  vec3 local = position * (o.s - 2.0 * bevel) + normal * bevel;
  vLocal = local / max(o.s, vec3(0.0001));
  vec3 bowed = normal + (position - normal * 0.5) * 0.16; // a slight crown, so a face carries a gradient

  vec3 p = o.p + o.r * local;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vNormal = normalMatrix * (o.r * bowed);
  vView = -mv.xyz;
  vSunAt = uSun * modelMatrix * vec4(p + o.r * normal * 0.008, 1.0);
  vShade = smoothstep(-2.6, 1.0, mv.z - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z);
  vGlow = clamp(o.g, 0.0, 1.0);
  vId = id;
  gl_Position = projectionMatrix * mv;
}
`;
