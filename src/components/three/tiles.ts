import * as THREE from "three";

/**
 * A box made of 24 corners that the vertex shader pushes apart: `position` says which corner, `normal` which face.
 * The gaps between faces are filled with bevels, which stay the same width however far a tile is stretched.
 * Without bevels a tile is 12 triangles instead of 44, which is what a machine with no graphics card can afford.
 */
export function tileGeometry(count: number, bevelled = true) {
  const position: number[] = [];
  const normal: number[] = [];
  const at: THREE.Vector3[] = []; // where each vertex would sit on a unit tile, to work out which way a triangle faces
  for (let corner = 0; corner < 8; corner++) {
    const sign = [corner & 4 ? 1 : -1, corner & 2 ? 1 : -1, corner & 1 ? 1 : -1];
    for (let axis = 0; axis < 3; axis++) {
      const n = [0, 0, 0];
      n[axis] = sign[axis];
      position.push(...sign.map((s) => s / 2));
      normal.push(...n);
      at.push(new THREE.Vector3(...sign.map((s, i) => s * 0.4 + n[i] * 0.1)));
    }
  }

  const index: number[] = [];
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const triangle = (a: number, b: number, c: number) => {
    const facing = ab.subVectors(at[b], at[a]).cross(ac.subVectors(at[c], at[a])).dot(at[a]);
    index.push(...(facing > 0 ? [a, b, c] : [a, c, b]));
  };
  const quad = (a: number, b: number, c: number, d: number) => {
    triangle(a, b, c);
    triangle(a, c, d);
  };
  const bits = [4, 2, 1];
  for (let axis = 0; axis < 3; axis++) {
    const [u, v] = bits.filter((_, i) => i !== axis);
    const [ui, vi] = [0, 1, 2].filter((i) => i !== axis);
    for (const side of [0, bits[axis]]) {
      quad(...([side, side + u, side + u + v, side + v].map((c) => c * 3 + axis) as [number, number, number, number]));
    }
    // The four edges that run along this axis join the two other faces.
    for (const edge of bevelled ? [0, u, v, u + v] : []) {
      const far = edge + bits[axis];
      quad(edge * 3 + ui, far * 3 + ui, far * 3 + vi, edge * 3 + vi);
    }
  }
  for (let corner = 0; bevelled && corner < 8; corner++) triangle(corner * 3, corner * 3 + 1, corner * 3 + 2);

  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setIndex(index);
  geometry.instanceCount = count;
  return geometry;
}

const SUN = new THREE.Vector3(-0.45, 0.75, 0.62).normalize(); // same direction as SUN in the shader
const REACH = 2.9; // half the width of the largest scene

/** One soft light with real shadows: the tiles are drawn from its point of view into a depth map. */
export function createSun(geometry: THREE.BufferGeometry, material: THREE.ShaderMaterial, size: number, taps: number) {
  const depthTexture = new THREE.DepthTexture(size, size);
  depthTexture.compareFunction = THREE.LessEqualCompare;
  depthTexture.minFilter = depthTexture.magFilter = THREE.LinearFilter;
  const target = new THREE.WebGLRenderTarget(size, size, { depthTexture });
  const camera = new THREE.OrthographicCamera();
  // Same tiles, same uniforms, depth only.
  const caster = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: material.vertexShader,
      fragmentShader: "void main() {}",
      uniforms: material.uniforms,
      colorWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: 1.5,
      polygonOffsetUnits: 4,
    }),
  );
  caster.frustumCulled = false;
  caster.matrixWorldAutoUpdate = false; // it borrows the group's
  material.uniforms.uShadow.value = depthTexture;
  material.defines.SHADOW_TAPS = taps;

  return {
    /** Compiles the depth pass ahead of its first use. */
    prepare: (gl: THREE.WebGLRenderer) => gl.compileAsync(caster, camera),
    /** Call before drawing the scene. `group` holds the tiles and has an up-to-date world matrix. */
    render(gl: THREE.WebGLRenderer, group: THREE.Object3D) {
      const reach = REACH * group.scale.x;
      camera.left = camera.bottom = -reach;
      camera.right = camera.top = reach;
      camera.near = 8 - reach * 1.4;
      camera.far = 8 + reach * 1.4;
      camera.position.copy(group.position).addScaledVector(SUN, 8);
      camera.lookAt(group.position);
      camera.updateMatrixWorld();
      camera.updateProjectionMatrix();
      material.uniforms.uSun.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      caster.matrixWorld.copy(group.matrixWorld);
      gl.setRenderTarget(target);
      gl.render(caster, camera);
      gl.setRenderTarget(null);
    },
    dispose() {
      target.dispose();
      depthTexture.dispose();
      caster.material.dispose();
    },
  };
}
