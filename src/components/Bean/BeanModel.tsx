import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { roundGeometry } from './roundGeometry';

const MODEL_URL = `${import.meta.env.BASE_URL}models/Coffee_bean.glb`;

/** A fine noise, used as a bump map so the surface reads as roasted, not plastic. */
function grainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d')!;
  context.fillStyle = 'gray';
  context.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i += 1) {
    const shade = 90 + Math.random() * 80;
    context.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    context.beginPath();
    context.arc(Math.random() * 256, Math.random() * 256, 0.6 + Math.random() * 1.8, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

/** Soft studio panels: [intensity, colour, position, size]. Each panel faces the centre. */
const PANELS: [number, string, [number, number, number], [number, number]][] = [
  [2, 'white', [0, 4, 3], [8, 3]],
  [1.2, 'white', [-4, 0, 2], [6, 2]],
  [0.8, '#f0c467', [4, -1, 1], [6, 2]],
];

/** Draws the panels into a cube map once; it gives the roast its oily sheen. */
function studioEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLCubeRenderTarget {
  const studio = new THREE.Scene();
  const geometry = new THREE.PlaneGeometry(1, 1);
  const materials = PANELS.map(([intensity, color, position, [width, height]]) => {
    const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false });
    material.color.multiplyScalar(intensity);
    const panel = new THREE.Mesh(geometry, material);
    panel.position.set(...position);
    panel.scale.set(width, height, 1);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
    return material;
  });
  const target = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType });
  new THREE.CubeCamera(0.1, 1000, target).update(renderer, studio);
  geometry.dispose();
  materials.forEach((material) => material.dispose());
  return target;
}

function light(color: string, intensity: number, x: number, y: number, z: number) {
  const lamp = new THREE.DirectionalLight(color, intensity);
  lamp.position.set(x, y, z);
  return lamp;
}

/** The lit scene, with `group` to pose and `glint`, a lamp that circles the bean. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  const glint = light('#fff4e2', 2.4, 0, 1, 0);
  scene.add(
    new THREE.AmbientLight(0xffffff, 0.55),
    light('#fff1dc', 2.6, 4, 6, 5),
    light('#ffb36b', 2.2, -5, -1, -2),
    glint,
    group,
  );

  let environment = studioEnvironment(renderer);
  scene.environment = environment.texture;

  return {
    scene,
    group,
    glint,
    /** A restored WebGL context comes back without the reflections. */
    relight() {
      environment.dispose();
      environment = studioEnvironment(renderer);
      scene.environment = environment.texture;
    },
    dispose: () => environment.dispose(),
  };
}

/** Loads the bean, centred on the origin, with its largest side in world units. */
export async function loadBean() {
  const { scene: model } = await new GLTFLoader().loadAsync(MODEL_URL);
  const bump = grainTexture();
  const used: { dispose: () => void }[] = [bump];
  model.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    // Rounds off the low-poly edges without changing the shape of the model.
    node.geometry = roundGeometry(node.geometry);
    node.material = new THREE.MeshPhysicalMaterial({
      color: (node.material as THREE.MeshStandardMaterial).color,
      roughness: 0.38,
      clearcoat: 0.6,
      clearcoatRoughness: 0.22,
      bumpMap: bump,
      bumpScale: 1.4,
      side: THREE.DoubleSide,
    });
    used.push(node.geometry, node.material);
  });
  const box = new THREE.Box3().setFromObject(model);
  const { x, y, z } = box.getSize(new THREE.Vector3());
  model.position.sub(box.getCenter(new THREE.Vector3()));
  return { model, size: Math.max(x, y, z) || 1, dispose: () => used.forEach((item) => item.dispose()) };
}
