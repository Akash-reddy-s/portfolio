// Everything in the 3D scenes is one material: thin metal plates in a photo studio,
// with a highlighter for whatever has been found.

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
export const systemsVertexShader = /* glsl */ `
uniform float uCount, uTime, uStage, uLoop, uPulse, uQuery, uModelFrom, uModelTo, uModelMix, uPointerOn;
uniform vec2 uPointer;
${varyings}

struct Pose { vec3 p; vec3 s; mat3 r; float g; };
float paper = 0.0;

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

// 0. The loose swarm: a slow galaxy before anything is built.
Pose galaxy(float id, vec4 h) {
  float f = id / uCount;
  float r = 0.45 + 2.2 * sqrt(f);
  float a = id * 2.39996 + uTime * 0.32 / r;
  vec3 p = vec3(cos(a) * r, sin(a * 2.0 + uTime * 0.5) * 0.16 * r + (h.x - 0.5) * 0.3, sin(a) * r);
  mat3 view = rotX(0.62) * rotZ(-0.2);
  return Pose(view * p, vec3(0.17, 0.1, 0.012) * (0.5 + h.y), view * rotY(-a) * rotX(1.2 + h.z + uTime * 0.3), step(0.985, h.w));
}

// 1. RAG: a page is read, its chunks fly into a vector cloud, a query pulls the nearest back out.
Pose rag(float id, vec4 h) {
  const float CELLS = 190.0, ANSWER = 44.0;
  mat3 tilt = rotY(0.52) * rotX(-0.05);
  vec3 pageAt = vec3(-1.72, 0.0, 0.0);
  float cell = mod(id, CELLS);
  vec2 g = vec2(mod(cell, 10.0), floor(cell / 10.0));
  vec3 slot = vec3((g.x - 4.5) * 0.132, (9.0 - g.y) * 0.112, 0.0);
  vec3 size = vec3(0.132, 0.03, 0.012);
  float keep = 1.0;
  float tone = 0.5;
  if (g.y < 1.0) { size.y = 0.085; keep = step(g.x, 5.5); tone = 0.9; }
  else if (g.y < 8.0) keep = step(g.x, 9.0 - 4.0 * step(0.62, hash4(g.y + 4.0).x));
  else if (g.y < 13.0) { size = vec3(0.114, 0.092, 0.03); tone = g.y < 9.0 ? 0.42 : 0.06; }
  else {
    float ridge = 1.2 + 2.3 * abs(sin(g.x * 0.75 + 0.4)) + 0.9 * sin(g.x * 1.9);
    float up = step(18.0 - g.y, ridge);
    size = vec3(0.13, 0.11, 0.03 + 0.16 * up);
    slot.z = size.z * 0.5;
    tone = 0.4 * up;
  }

  if (id < CELLS) {
    paper = tone;
    float scanY = mix(1.15, -1.15, uLoop / 0.24);
    float scan = exp(-pow((slot.y - scanY) * 9.0, 2.0)) * (1.0 - step(0.26, uLoop));
    float lift = during(0.22, 0.5, uLoop) * h.y;
    return Pose(pageAt + tilt * (slot + vec3(0.0, 0.0, scan * 0.22 + lift * 0.12)), size * keep * (1.0 - lift * 0.35), tilt, smoothstep(0.35, 0.8, scan));
  }

  // The vector space: five loose topics, slowly turning.
  float topic = floor(h.x * 5.0);
  float ta = topic * 1.2566 + 0.5;
  vec3 local = vec3(cos(ta) * 0.6, sin(ta) * 0.62, sin(topic * 2.1) * 0.5) + ball(hash4(id + 71.0)) * 0.5;
  mat3 turn = rotY(uTime * 0.22);
  vec3 cloudAt = vec3(0.12, 0.0, 0.0);
  float qa = mod(uQuery, 5.0) * 1.2566 + 0.5;
  vec3 q = vec3(cos(qa) * 0.6, sin(qa) * 0.62, sin(mod(uQuery, 5.0) * 2.1) * 0.5);

  // The answer: retrieved tiles set themselves into three highlighted lines.
  float seat = uCount - 1.0 - id;
  if (seat < ANSWER) {
    vec2 c = vec2(mod(seat, 16.0), floor(seat / 16.0));
    float at = 0.72 + c.x * 0.005 + c.y * 0.025;
    float u = span(at, at + 0.09, uLoop);
    vec3 from = cloudAt + turn * (q + (h.xyz - 0.5) * 0.3);
    vec3 to = vec3(1.62 + (c.x - 7.5) * 0.07, 0.2 - c.y * 0.17, 0.25);
    vec3 p = mix(from, to, u) + vec3(0.0, sin(u * 3.1416) * 0.45 * (h.x - 0.3), sin(u * 3.1416) * 0.7);
    float shown = span(at - 0.05, at, uLoop) * (1.0 - span(0.965, 1.0, uLoop));
    return Pose(p, vec3(0.071, 0.115, 0.03) * shown, rotY((1.0 - u) * 5.0) * rotX((1.0 - u) * 3.0), 1.0);
  }

  // A third of the cloud arrives fresh from the page on every loop.
  float fresh = step(h.w, 0.36);
  float at = 0.24 + h.y * 0.2;
  float u = mix(1.0, span(at, at + 0.15, uLoop), fresh);
  vec3 home = cloudAt + turn * local;
  vec3 p = mix(pageAt + tilt * slot, home, u);
  p += vec3(0.0, (h.z - 0.35) * 1.3, 0.9) * sin(u * 3.1416) * fresh;
  float shown = mix(1.0, span(at - 0.03, at, uLoop) * (1.0 - span(0.96, 1.0, uLoop)), fresh);

  float reach = distance(local, q);
  float wave = exp(-pow((reach - (uLoop - 0.5) * 9.0) * 6.0, 2.0)) * during(0.49, 0.72, uLoop);
  float hit = (1.0 - span(0.24, 0.32, reach)) * span(0.53, 0.6, uLoop) * (1.0 - span(0.95, 1.0, uLoop));
  vec3 s = mix(vec3(0.12, 0.06, 0.012), vec3(0.085, 0.052, 0.01), u) * shown * (1.0 + hit * 0.7 + wave * 0.5);
  mat3 r = rotY(h.x * TAU + uTime * 0.3) * rotX((h.y - 0.5) * 2.0);
  return Pose(p, s, r, max(hit, wave * 0.75));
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
    return Pose(ask + n * (0.32 + 0.07 * beat * (0.5 + 0.5 * sin(uTime * 9.0))), vec3(0.075, 0.05, 0.02), rotY(1.5708 - a) * rotX(-asin(z)), beat * step(h.x, 0.55));
  }
  id -= 170.0;
  if (id < 224.0) {
    float k = floor(id / 56.0);
    float a = mod(id, 56.0) / 56.0 * TAU + uTime * (0.8 + 0.2 * k);
    float on = span(0.14 + 0.03 * k, 0.2 + 0.03 * k, uLoop) * (1.0 - span(0.44, 0.5, uLoop));
    mat3 r = rotX(0.5 + k) * rotY(uTime * 0.4 + k) * rotZ(a);
    return Pose(agentNode(k) + r * vec3(0.19 + 0.05 * on, 0.0, 0.0), vec3(0.075, 0.014, 0.075), r, on);
  }
  id -= 224.0;
  if (id < 192.0) {
    float j = floor(id / 16.0);
    float layer = mod(id, 16.0);
    float ok = accepted(j);
    float fall = (1.0 - ok) * span(0.5, 0.66, uLoop) * (1.0 - span(0.96, 1.0, uLoop));
    float on = span(0.3 + 0.012 * j, 0.36 + 0.012 * j, uLoop) * (1.0 - span(0.92, 1.0, uLoop)) * ok * step(8.0, layer);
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
    paper = 0.34 * written;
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
    return Pose(view * vec3(x.x * W, high * 0.5 - 0.35 + ring * 0.2, x.y * W), vec3(0.098, high, 0.098), view, max(smoothstep(0.5, 0.56, v) * clamp(trained, 0.0, 1.0), pick * 0.9));
  }
  vec2 x = h.xy * 1.9 - 0.95;
  float u = fract(h.z + uTime * (0.16 + 0.1 * h.w));
  float floorY = 0.62 * learned(x) + 0.05 * step(0.0, u);
  float bad = smoothstep(0.5, 0.56, learned(x));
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
  vPaper = paper;
  float flight = 0.0;
  if (t > 0.0001) {
    paper = 0.0;
    Pose b = system(stageFloor + 1.0, id, h);
    float e = smoothstep(0.0, 1.0, clamp((t - h.x * 0.45) / 0.55, 0.0, 1.0));
    flight = sin(e * 3.1416);
    vPaper = mix(vPaper, paper, e);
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

  vec4 mv = modelViewMatrix * vec4(o.p + o.r * (position * o.s), 1.0);
  vNormal = normalMatrix * (o.r * normal);
  vView = -mv.xyz;
  vShade = smoothstep(-2.6, 1.0, mv.z - (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z);
  vUv = uv;
  vDim = abs(normal.x) > 0.5 ? o.s.zy : abs(normal.y) > 0.5 ? o.s.xz : o.s.xy;
  vFace = 1.0;
  vGlow = clamp(o.g, 0.0, 1.0);
  vId = id;
  gl_Position = projectionMatrix * mv;
}
`;
