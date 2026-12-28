import { MathUtils } from 'three';

const { clamp, lerp, smootherstep, smoothstep } = MathUtils;

/** Side of the bean's canvas in CSS pixels, and the share of it the bean fills. */
export const BOX = 460;
export const FILL = 0.8;

/** Places the bean passes through, down the page. */
const SLOT = '[data-bean-slot]';
const MIN_LEG = 80;
/** Scroll distance, in pixels, that takes the bean about one turn. */
const TURN = 1142;

export interface Stop {
  scroll: number;
  x: number;
  y: number;
  size: number;
}

function toStop(node: Element, maxScroll: number): Stop {
  const rect = node.getBoundingClientRect();
  const y = rect.top + window.scrollY + rect.height / 2;
  return {
    scroll: clamp(y - window.innerHeight / 2, 0, maxScroll),
    x: rect.left + window.scrollX + rect.width / 2,
    y,
    size: rect.width,
  };
}

export function readStops(): Stop[] {
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  return Array.from(document.querySelectorAll(SLOT))
    .map((node) => toStop(node, maxScroll))
    .filter((stop) => stop.size > 0)
    // The page order can differ from the scroll order, as in the gallery grid.
    .sort((a, b) => a.scroll - b.scroll)
    // Two places at almost the same scroll would make the bean jump between them.
    .filter((stop, i, all) => i === 0 || stop.scroll - all[i - 1].scroll > MIN_LEG);
}

/** Slope through a stop, from its neighbours, so the path never comes to a halt there. */
function slope(stops: Stop[], i: number): number {
  if (i === 0 || i === stops.length - 1) return 0;
  const a = stops[i - 1];
  const b = stops[i + 1];
  return (b.x - a.x) / (b.scroll - a.scroll || 1);
}

/**
 * Page position for a scroll value. The bean rides with the screen and keeps
 * moving: it crosses from stop to stop on a smooth curve and bobs on the way,
 * passing through the middle of each stop without ever parking there.
 */
export function pointAt(stops: Stop[], scroll: number) {
  let index = 0;
  while (index < stops.length - 2 && scroll > stops[index + 1].scroll) index += 1;
  const a = stops[index];
  const b = stops[index + 1] ?? a;
  const h = b.scroll - a.scroll || 1;
  const raw = clamp((scroll - a.scroll) / h, 0, 1);
  const t = smootherstep(raw, 0, 1);

  const t2 = raw * raw;
  const t3 = t2 * raw;
  const curve =
    a.x * (2 * t3 - 3 * t2 + 1) +
    slope(stops, index) * h * (t3 - 2 * t2 + raw) +
    b.x * (3 * t2 - 2 * t3) +
    slope(stops, index + 1) * h * (t3 - t2);
  // Short legs get small waves and the ends of the trip none, so the speed never jumps at a stop.
  const isFirst = index === 0;
  const isLast = index >= stops.length - 2;
  const reach = Math.min(h / window.innerHeight, 1) * (isFirst ? raw : 1) * (isLast ? 1 - raw : 1);
  // The side of the swing flips on every leg, which keeps the curve unbroken.
  const swing = Math.sin(Math.PI * raw) * (index % 2 ? -1 : 1) * window.innerWidth * 0.03 * reach;
  const half = lerp(a.size, b.size, t) / 2;
  const x = clamp(curve + swing, half, document.documentElement.clientWidth - half);

  const first = stops[0];
  const last = stops[stops.length - 1];
  const bob = Math.sin(Math.PI * 2 * raw) * window.innerHeight * 0.06 * reach;
  // The first stop lets go of the bean gently and the last one takes it the same way.
  const leave = isFirst ? -h * (t3 - 2 * t2 + raw) : 0;
  const land = isLast ? -h * (t3 - t2) : 0;
  let y = scroll + lerp(a.y - a.scroll, b.y - b.scroll, smoothstep(raw, 0, 1)) + bob + leave + land;
  if (scroll <= first.scroll) y = first.y;
  if (scroll >= last.scroll) y = last.y;

  // Whole turns on every leg, so the bean shows its crease each time it reaches a stop.
  const turns = (i: number) => (stops[i + 1] ? Math.max(Math.round((stops[i + 1].scroll - stops[i].scroll) / TURN), 1) : 0);
  let roll = raw * turns(index);
  for (let i = 0; i < index; i += 1) roll += turns(i);

  // 1 while the nearest stop is well inside the screen, 0 once it is about to leave it.
  const edge = Math.min(window.innerHeight * 0.45, h / 2);
  const seated = 1 - smoothstep(Math.min(raw, 1 - raw) * h, edge * 0.45, edge);

  return {
    x,
    y,
    roll: roll * Math.PI * 2,
    size: lerp(a.size, b.size, t),
    resting: Math.abs(raw - 0.5) * 2,
    near: raw < 0.5 ? a : b,
    seated,
  };
}

/** 0 on the first screen, 1 once the first resting place is nearly in view. */
export function arrival(stops: Stop[], scroll: number) {
  return smoothstep(scroll / (stops[0].scroll || 1), 0.25, 0.95);
}
