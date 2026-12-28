import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createStudio, loadBean } from './BeanModel';
import { arrival, BOX, FILL, pointAt, readStops, type Stop } from './journey';

/** The turn at which the bean rests: the crease faces the visitor. */
const REST = { x: 1.35, y: 0.65, z: 0 };
const FOV = 30;
const DISTANCE = 5;
/** How fast the bean catches up with the page; lower is softer. */
const SOFTNESS = 7;
/** The same on narrow screens, where the bean sits in its ring and a finger already scrolls softly. */
const SOFTNESS_NARROW = 14;
/** Height of the scene, in world units, at the distance of the bean. */
const VIEW = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DISTANCE;

const { damp, lerp, smootherstep } = THREE.MathUtils;

/** Runs the bean inside `node` and returns a function that takes it all down. */
function startBean(node: HTMLElement, onError: (error: unknown) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio, 1), 2));
  renderer.setSize(BOX, BOX);
  node.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 1000);
  camera.position.z = DISTANCE;
  const studio = createStudio(renderer);
  const { scene, group, glint } = studio;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
  const drift = { x: 0, y: 0 };
  const started = performance.now();
  let stops: Stop[] = [];
  // The bean follows `scroll`, which follows `lead`, which follows the page: two soft
  // steps, so a jerk of the wheel never reaches it as a jerk.
  let lead = window.scrollY;
  let scroll = lead;
  let size = 1;
  let last = started;
  let frame = 0;
  let ready = false;
  let disposed = false;

  // Frames are drawn on demand: a scroll wakes the bean, and it falls asleep when out of sight.
  const wake = () => {
    if (ready && !frame) frame = requestAnimationFrame(tick);
  };

  function tick(now: number) {
    frame = 0;
    if (stops.length === 0) return;
    const step = Math.min(Math.max(now - last, 0) / 1000, 0.05);
    last = now;

    const still = reduced.matches;
    const narrow = !still && window.innerWidth < 896;
    const softness = narrow ? SOFTNESS_NARROW : SOFTNESS;
    lead = still ? window.scrollY : damp(lead, window.scrollY, softness, step);
    scroll = still ? lead : damp(scroll, lead, softness, step);
    pointer.smoothX = damp(pointer.smoothX, still ? 0 : pointer.x, 4, step);
    pointer.smoothY = damp(pointer.smoothY, still ? 0 : pointer.y, 4, step);
    drift.x = still ? 0 : damp(drift.x, 0, 6, step);
    drift.y = still ? 0 : damp(drift.y, 0, 6, step);

    // With reduced motion the bean does not fly: it fades from one stop to the next.
    const path = pointAt(stops, scroll);
    const point = still ? { ...path.near, resting: path.resting, roll: 0 } : path;
    // Below 56rem there is no empty margin to fly through, so the bean keeps to its
    // place while that is on screen and fades out before it could cover any text.
    if (narrow) {
      point.x = lerp(point.x, path.near.x, path.seated);
      point.y = lerp(point.y, path.near.y, path.seated);
    }
    let visible = arrival(stops, scroll);
    const enter = still ? 0 : 1 - visible;
    const x = point.x + enter * window.innerWidth * 0.18 + drift.x;
    // On screen, not on the page: the browser's own scrolling must not tug at the bean.
    const y = point.y + drift.y - scroll;

    if (still) visible *= smootherstep(point.resting, 0.1, 0.5);
    else if (narrow) visible *= smootherstep(path.seated, 0.6, 0.97);

    node.style.opacity = visible.toFixed(3);
    node.style.transform = `translate3d(${x - BOX / 2}px, ${y - BOX / 2}px, 0) scale(${point.size / (BOX * FILL)})`;

    const time = (now - started) / 1000;
    const sway = still ? 0 : Math.sin(time * 0.5) * 0.09;
    group.position.y = still ? 0 : Math.sin(time * 0.9) * VIEW * 0.018;
    group.scale.setScalar((VIEW * FILL) / size);
    // z spins the bean around its long axis; y tilts it in the plane of the screen.
    group.rotation.set(
      REST.x + pointer.smoothY * 0.25,
      REST.y + pointer.smoothX * 0.3 + sway,
      REST.z + pointer.smoothX * 0.25 + point.roll,
    );

    // The lamp's highlight keeps sliding across the roast.
    const sweep = still ? 0.8 : time * 0.9 + scroll * 0.006;
    glint.position.set(Math.cos(sweep) * 5, Math.sin(sweep * 0.7) * 3, 3);

    // Nothing is rendered while the bean is invisible, off screen or under the footer.
    const offScreen = Math.abs(y - window.innerHeight / 2) > window.innerHeight;
    const covered = scroll >= stops[stops.length - 1].scroll - 1;
    const hidden = document.documentElement.hasAttribute('data-bean-hidden');
    const drawn = visible > 0.002 && !offScreen && !covered && !hidden;
    if (drawn) renderer.render(scene, camera);

    const settling = !hidden && Math.abs(scroll - window.scrollY) > 0.5;
    if (settling || (drawn && !still)) wake();
  }

  // Slots are measured when the layout changes, not on every frame.
  const measure = () => {
    const next = readStops();
    // When the page changes height under the bean, it drifts to its new place instead of jumping.
    if (stops.length > 0 && next.length > 0) {
      const was = pointAt(stops, scroll);
      const now = pointAt(next, scroll);
      drift.x += was.x - now.x;
      drift.y += was.y - now.y;
    }
    stops = next;
    wake();
  };

  const onMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  const onRestored = () => {
    studio.relight();
    wake();
  };

  const layout = new ResizeObserver(measure);
  layout.observe(document.body);
  const sheet = new MutationObserver(wake);
  sheet.observe(document.documentElement, { attributeFilter: ['data-bean-hidden'] });
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  reduced.addEventListener('change', wake);
  renderer.domElement.addEventListener('webglcontextrestored', onRestored);

  let disposeBean = () => {};
  loadBean()
    .then(async (bean) => {
      if (disposed) return bean.dispose();
      disposeBean = bean.dispose;
      size = bean.size;
      group.add(bean.model);
      // The shader is compiled and the buffers are uploaded now, unseen, not on the first scroll.
      await renderer.compileAsync(scene, camera);
      if (disposed) return;
      renderer.render(scene, camera);
      ready = true;
      wake();
    })
    .catch((error) => {
      if (!disposed) onError(error);
    });

  return () => {
    disposed = true;
    ready = false;
    cancelAnimationFrame(frame);
    layout.disconnect();
    sheet.disconnect();
    window.removeEventListener('resize', measure);
    window.removeEventListener('scroll', wake);
    window.removeEventListener('pointermove', onMove);
    reduced.removeEventListener('change', wake);
    renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
    disposeBean();
    studio.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}

/**
 * The bean has its own small canvas, fixed to the screen. Its place comes only from the
 * softened scroll, so it glides however roughly the page itself is moved.
 */
export default function BeanCanvas() {
  const layer = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<unknown>(null);
  // Hands a failed model to BeanBoundary.
  if (error) throw error;

  useEffect(() => startBean(layer.current!, setError), []);

  return <div ref={layer} className="bean-layer" aria-hidden="true" style={{ width: BOX, height: BOX, opacity: 0 }} />;
}
