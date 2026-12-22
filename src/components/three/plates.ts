"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { fragmentShader } from "./shaders";

const isLight = () => (document.documentElement.dataset.theme === "light" ? 1 : 0);

function plateGeometry(count: number) {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = box.index;
  geometry.attributes = box.attributes;
  geometry.instanceCount = count;
  return geometry;
}

/** An instanced set of plates, or of whatever `look` describes. Position comes from the vertex shader. */
export function usePlates(vertexShader: string, count: number, uniforms: Record<string, unknown>, look = { geometry: plateGeometry, fragmentShader }) {
  const plates = useMemo(() => {
    const geometry = look.geometry(count);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: look.fragmentShader,
      uniforms: {
        uCount: { value: count },
        uTheme: { value: isLight() },
        uMark: { value: new THREE.Vector3(0.886, 1, 0.231) }, // --mark
        ...Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
      },
    });
    return { geometry, material };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- uniforms are initial values only, look is constant
  }, [vertexShader, count]);

  useEffect(
    () => () => {
      plates.geometry.dispose();
      plates.material.dispose();
    },
    [plates],
  );
  return plates;
}

export function followTheme(material: THREE.ShaderMaterial, dt: number, still: boolean) {
  const u = material.uniforms.uTheme;
  u.value = still ? isLight() : THREE.MathUtils.damp(u.value, isLight(), 7, dt);
}

const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const inverse = new THREE.Matrix4();

/** Where the cursor meets a group's own z = 0 plane, in that group's coordinates. */
export function pointerOnPlane(group: THREE.Group, ndc: THREE.Vector2, raycaster: THREE.Raycaster, camera: THREE.Camera, target: THREE.Vector3) {
  raycaster.setFromCamera(ndc, camera);
  return raycaster.ray.applyMatrix4(inverse.copy(group.matrixWorld).invert()).intersectPlane(plane, target);
}

