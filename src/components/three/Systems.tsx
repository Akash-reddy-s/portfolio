"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { activeScene, beat, model, stage } from "@/lib/stage";
import { followTheme, pointerOnPlane, usePlates } from "./plates";
import { systemsVertexShader, tileFragmentShader } from "./shaders";
import { createSun, tileGeometry } from "./tiles";

const { damp, clamp } = THREE.MathUtils;
const LOOP_SECONDS = 11;
/** Loop phase at which each beat starts, per chapter. Must match the phases in the shader. */
const BEATS = [[0], [0, 0.24, 0.5, 0.72], [0, 0.2, 0.5, 0.68], [0, 0.26, 0.55, 0.78], [0, 0.3, 0.6]];
/** The phase that best sums up each system in a single frame. */
const STILL = [0, 0.93, 0.93, 0.27, 0.8];
const BEVELLED = { geometry: tileGeometry, fragmentShader: tileFragmentShader };
const PLAIN = { geometry: (count: number) => tileGeometry(count, false), fragmentShader: tileFragmentShader };
const hit = new THREE.Vector3();

/** `shadows` is the size of the shadow map, 0 for none and plain tiles; `taps` is how many times each pixel reads it. */
export function Systems({ count, shadows, taps, still }: { count: number; shadows: number; taps: number; still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const size = useThree((s) => s.size);
  const pointer = useRef({ ndc: new THREE.Vector2(), on: 0, seen: -10 });
  const run = useRef({ chapter: 0, loop: 0, pulse: 9, from: 0, to: 0, mix: 1 });
  const { geometry, material } = usePlates(systemsVertexShader, count, {
    uTime: 3, uStage: 0, uLoop: 0, uPulse: 9, uQuery: 0, uSpin: 0, uShadow: null, uSun: new THREE.Matrix4(),
    uModelFrom: 0, uModelTo: 0, uModelMix: 1, uPointer: new THREE.Vector2(9, 9), uPointerOn: 0, uBevel: shadows ? 0.011 : 0,
  }, shadows ? BEVELLED : PLAIN);
  const sun = useMemo(() => (shadows ? createSun(geometry, material, shadows, taps) : null), [geometry, material, shadows, taps]);
  useEffect(() => () => sun?.dispose(), [sun]);

  // Compile ahead of time, so the first scroll into the section does not hitch.
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    gl.compileAsync(scene, camera);
    sun?.prepare(gl);
  }, [gl, scene, camera, sun]);

  useEffect(() => {
    const p = pointer.current;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.ndc.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      p.seen = performance.now();
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  const shown = activeScene.use() === "work";

  useFrame(({ gl, camera, raycaster, viewport }, delta) => {
    if (!shown) return;
    const g = group.current!;
    const u = material.uniforms;
    const p = pointer.current;
    const r = run.current;
    const dt = Math.min(delta, 0.05);

    // Layout: right of the copy on wide screens, above it on tall ones.
    const tall = size.width < size.height;
    const scale = tall ? viewport.width / 4.85 : Math.min(1.12, (viewport.width * 0.56) / 4.7);
    g.scale.setScalar(scale);
    g.position.set(tall ? 0 : viewport.width * 0.215, tall ? viewport.height * 0.22 : 0.12, 0);
    stage.yaw *= Math.exp(-0.6 * dt);
    stage.pitch *= Math.exp(-0.6 * dt);
    g.rotation.y = damp(g.rotation.y, stage.yaw + (still ? 0 : p.ndc.x * 0.16), 6, dt);
    g.rotation.x = damp(g.rotation.x, stage.pitch - (still ? 0 : p.ndc.y * 0.1), 6, dt);
    g.updateMatrixWorld();

    u.uStage.value = still ? Math.round(stage.work) : damp(u.uStage.value, stage.work, 7, dt);
    const now = clamp(Math.round(stage.work), 0, 4);
    if (now !== r.chapter) {
      r.chapter = now;
      r.loop = 0; // arrive at the start of the story
    }

    r.pulse += dt;
    if (stage.jump !== null) {
      r.loop = stage.jump;
      r.pulse = 0;
      stage.jump = null;
    }
    if (!still) {
      u.uTime.value += dt;
      r.loop += dt / LOOP_SECONDS;
      if (r.loop >= 1) {
        r.loop = 0;
        stage.query++;
        stage.model = (stage.model + 1) % 3;
      }
    }
    // The still version rests on the finished result.
    u.uLoop.value = still ? STILL[now] : r.loop;
    u.uPulse.value = r.pulse;
    u.uQuery.value = stage.query;
    // The globe turns once a question; asking early lets it catch up instead of jumping.
    const spin = stage.query + u.uLoop.value;
    u.uSpin.value = still ? spin : damp(u.uSpin.value, spin, 4, dt);
    const phase = u.uLoop.value;
    beat.set(BEATS[now].findLastIndex((start) => phase >= start));

    if (stage.model !== r.to) {
      r.from = r.to;
      r.to = stage.model;
      r.mix = still ? 1 : 0;
      model.set(r.to);
    }
    r.mix = Math.min(1, r.mix + dt / 1.1);
    u.uModelFrom.value = r.from;
    u.uModelTo.value = r.to;
    u.uModelMix.value = r.mix * r.mix * (3 - 2 * r.mix);

    p.on = damp(p.on, !still && performance.now() - p.seen < 2500 ? 1 : 0, 5, dt);
    u.uPointerOn.value = p.on;
    if (p.on > 0.01 && pointerOnPlane(g, p.ndc, raycaster, camera, hit)) u.uPointer.value.set(hit.x, hit.y);
    followTheme(material, dt, still);
    sun?.render(gl, g);
  });

  return (
    <group ref={group} visible={shown}>
      <mesh geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
