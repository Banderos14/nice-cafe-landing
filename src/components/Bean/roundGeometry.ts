import * as THREE from 'three';

/**
 * Curved PN triangles: splits every face into `segments`² smaller ones that
 * bulge along the vertex normals. The original vertices stay where they are,
 * so the bean keeps its shape and only loses its low-poly corners.
 */
export function roundGeometry(source: THREE.BufferGeometry, segments = 4): THREE.BufferGeometry {
  const flat = source.index ? source.toNonIndexed() : source;
  const position = flat.getAttribute('position');
  const normal = flat.getAttribute('normal');
  const uv = flat.getAttribute('uv');

  // Corners that share a position share one normal, so neighbouring faces never crack apart.
  const keys: string[] = [];
  const shared = new Map<string, THREE.Vector3>();
  for (let i = 0; i < position.count; i += 1) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)].map((v) => v.toFixed(6)).join();
    keys.push(key);
    const sum = shared.get(key) ?? new THREE.Vector3();
    shared.set(key, sum.add(new THREE.Vector3().fromBufferAttribute(normal, i)));
  }
  shared.forEach((sum) => sum.normalize());

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  for (let face = 0; face < position.count; face += 3) {
    const p = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(position, face + k));
    const n = [0, 1, 2].map((k) => shared.get(keys[face + k])!);

    // Control point a third of the way from corner i to corner j, on i's tangent plane.
    const edge = (i: number, j: number) => {
      const lift = p[j].clone().sub(p[i]).dot(n[i]);
      return p[i].clone().multiplyScalar(2).add(p[j]).addScaledVector(n[i], -lift).divideScalar(3);
    };
    const c = [edge(0, 1), edge(1, 0), edge(1, 2), edge(2, 1), edge(2, 0), edge(0, 2)];
    const mean = c.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(6);
    const corner = p[0].clone().add(p[1]).add(p[2]).divideScalar(3);
    const centre = mean.multiplyScalar(1.5).addScaledVector(corner, -0.5);

    const vertex = (i: number, j: number) => {
      const u = i / segments;
      const v = j / segments;
      const w = 1 - u - v;
      const terms: [THREE.Vector3, number][] = [
        [p[0], w * w * w],
        [p[1], u * u * u],
        [p[2], v * v * v],
        [c[0], 3 * w * w * u],
        [c[1], 3 * w * u * u],
        [c[2], 3 * u * u * v],
        [c[3], 3 * u * v * v],
        [c[4], 3 * v * v * w],
        [c[5], 3 * v * w * w],
        [centre, 6 * u * v * w],
      ];
      const point = terms.reduce((sum, [control, weight]) => sum.addScaledVector(control, weight), new THREE.Vector3());
      const facing = n[0].clone().multiplyScalar(w).addScaledVector(n[1], u).addScaledVector(n[2], v).normalize();
      positions.push(point.x, point.y, point.z);
      normals.push(facing.x, facing.y, facing.z);
      uvs.push(
        uv ? w * uv.getX(face) + u * uv.getX(face + 1) + v * uv.getX(face + 2) : 0,
        uv ? w * uv.getY(face) + u * uv.getY(face + 1) + v * uv.getY(face + 2) : 0,
      );
    };

    for (let i = 0; i < segments; i += 1) {
      for (let j = 0; j < segments - i; j += 1) {
        vertex(i, j);
        vertex(i + 1, j);
        vertex(i, j + 1);
        if (i + j < segments - 1) {
          vertex(i + 1, j);
          vertex(i + 1, j + 1);
          vertex(i, j + 1);
        }
      }
    }
  }

  const rounded = new THREE.BufferGeometry();
  rounded.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  rounded.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  rounded.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return rounded;
}
