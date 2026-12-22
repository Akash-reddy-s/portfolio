"use client";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { entries } from "@/data/portfolio";
import { picked, stage } from "@/lib/stage";
import { fragmentShader, vertexShader } from "./shaders";

const TAU = Math.PI * 2;
const { damp, lerp, smoothstep } = THREE.MathUtils;
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const hit = new THREE.Vector3();
const inverse = new THREE.Matrix4();

type Props = { count: number; scene: "hero" | "contact"; still: boolean };

export function CardRing({ count, scene, still }: Props) {
  const group = useRef<THREE.Group>(null);
  const size = useThree((s) => s.size);
  const pointer = useRef({ ndc: new THREE.Vector2(0.3, 0.2), moved: false, seen: -10, energy: 0 });
  const motion = useRef({ spin: 0.6, card: 0, step: 0, nextAuto: 0 });

  const [geometry, material] = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = box.index;
    geo.attributes = box.attributes;
    geo.instanceCount = count;
    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uCount: { value: count },
        uTime: { value: 0 },
        uOpen: { value: still ? 1 : 0 },
        uSpin: { value: 0 },
        uPick: { value: 0 },
        uPickAmount: { value: 0 },
        uEnergy: { value: 0 },
        uTheme: { value: document.documentElement.dataset.theme === "light" ? 1 : 0 },
        uMark: { value: new THREE.Vector3(0.886, 1, 0.231) }, // --mark
      },
    });
    return [geo, mat] as const;
  }, [count, still]);

  useEffect(() => {
    const open = material.uniforms.uOpen;
    // Starts as the preloader curtain lifts, so the deck fans open in full view.
    const intro = still ? null : gsap.to(open, { value: 1, duration: 1.9, delay: 0.25, ease: "expo.inOut" });
    return () => {
      intro?.kill();
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material, still]);

  useEffect(() => {
    const p = pointer.current;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      p.energy = Math.min(p.energy + Math.hypot(e.movementX, e.movementY) * 0.0011, 0.55);
      p.ndc.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      p.moved = true;
      p.seen = performance.now() / 1000;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame(({ camera, raycaster, clock }, delta) => {
    const g = group.current!;
    const u = material.uniforms;
    const p = pointer.current;
    const m = motion.current;
    const dt = Math.min(delta, 0.05);
    const now = performance.now() / 1000;
    const portrait = size.width < size.height;

    const px = still ? 0 : p.ndc.x;
    const py = still ? 0 : p.ndc.y;
    if (scene === "hero") {
      // Scroll straightens the ring to face the camera, then flies through it.
      const align = smoothstep(stage.hero, 0, 0.6);
      const dive = stage.hero ** 2.4 * 11;
      const s = portrait ? Math.min(0.9, (size.width / size.height) * 1.24) : Math.min(0.96, 0.5 + size.width / 3200);
      g.scale.setScalar(s);
      g.position.set(lerp(portrait ? 0.25 : 1.35, 0, align), lerp(portrait ? 0.8 : 0.12, 0, align), dive);
      g.rotation.x = damp(g.rotation.x, lerp(-0.62 - py * 0.16, 0, align), 5, dt);
      g.rotation.y = damp(g.rotation.y, lerp(0.5 + px * 0.24, 0, align), 5, dt);
    } else {
      // It comes back at the end as a horizon the visitor looks across.
      const rise = still ? 1 : 1 - (1 - stage.contact) ** 3;
      g.scale.setScalar(portrait ? 0.8 : 1.55);
      g.position.set(0, lerp(-1.6, portrait ? 1 : 0.95, rise), 0);
      g.rotation.x = damp(g.rotation.x, -1.18 - py * 0.08, 5, dt);
      g.rotation.y = damp(g.rotation.y, px * 0.14, 5, dt);
    }
    if (still) {
      g.rotation.set(scene === "hero" ? -0.62 : -1.18, scene === "hero" ? 0.5 : 0, 0);
    }
    g.updateMatrixWorld();

    const scroll = Math.min(Math.abs(stage.scrollVelocity) / 60, 1);
    p.energy = damp(p.energy, 0, 2.2, dt);
    u.uEnergy.value = damp(u.uEnergy.value, p.energy + scroll * 0.35, 6, dt);
    if (!still) {
      u.uTime.value = clock.elapsedTime;
      m.spin += dt * (0.05 + p.energy * 0.9 + scroll * 1.6);
    }
    u.uSpin.value = m.spin;

    const cardAt = (angle: number) => {
      const turn = (angle - m.spin) / TAU;
      return Math.round((turn - Math.floor(turn)) * count) % count;
    };
    if (p.moved) {
      // Cast the cursor onto the ring's own plane and read the angle: that is the query.
      p.moved = false;
      raycaster.setFromCamera(p.ndc, camera);
      const ray = raycaster.ray.applyMatrix4(inverse.copy(g.matrixWorld).invert());
      if (ray.intersectPlane(plane, hit)) m.card = cardAt(Math.atan2(hit.y, hit.x));
    } else if (!still && now - p.seen > 5 && now > m.nextAuto) {
      // Nobody is pointing (touch, or an idle mouse): browse cards on the side that faces the viewer.
      m.step = (m.step + 2) % 5;
      m.card = cardAt((scene === "hero" ? 0.45 : -Math.PI / 2) + (m.step - 2) * 0.25);
      m.nextAuto = now + 3;
    }
    picked.set(m.card % entries.length);

    const target = (m.card / count) * TAU;
    const gap = target - u.uPick.value;
    const wrapped = gap - TAU * Math.round(gap / TAU);
    u.uPick.value += still ? wrapped : wrapped * (1 - Math.exp(-9 * dt));
    u.uPickAmount.value = still ? 1 : damp(u.uPickAmount.value, u.uOpen.value > 0.98 ? 1 : 0, 4, dt);

    const theme = document.documentElement.dataset.theme === "light" ? 1 : 0;
    u.uTheme.value = still ? theme : damp(u.uTheme.value, theme, 7, dt);
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
