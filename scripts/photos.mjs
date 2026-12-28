// Builds the responsive photo set. Originals live in photos-original/, the
// site gets public/photos/<name>-<width>.webp and src/data/photos.json.
// Needs cwebp (brew install webp). Run: npm run photos
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';

const run = promisify(execFile);
const SOURCE = 'photos-original';
const TARGET = 'public/photos';

// Full-screen hero photos need more pixels than cards; wood is only a texture.
const HERO = ['barista-steam', 'pastry-case', 'matcha-duo', 'room-glass'];
const TEXTURES = { wood: 1600 };
// Kept as an original, not used on the page.
const UNUSED = ['oak'];

const names = (await readdir(SOURCE)).filter((file) => file.endsWith('.webp')).map((file) => file.slice(0, -5)).filter((name) => !UNUSED.includes(name)).sort();

async function size(name) {
  const { stdout } = await run('webpinfo', [`${SOURCE}/${name}.webp`]);
  return [Number(/Width: (\d+)/.exec(stdout)[1]), Number(/Height: (\d+)/.exec(stdout)[1])];
}

function widthsFor(name, width) {
  if (TEXTURES[name]) return [TEXTURES[name]];
  const wanted = HERO.includes(name) ? [1280, 1920, 2880, 3840] : name.endsWith('-tall') ? [800, 1400] : [400, 640, 960, 1280, 1800];
  const fitting = wanted.filter((value) => value <= width);
  // A photo that falls between two steps keeps its own full width as the largest one.
  if (width - fitting.at(-1) > 150 && fitting.at(-1) < wanted.at(-1)) fitting.push(width);
  return fitting;
}

await mkdir(TARGET, { recursive: true });
const manifest = {};
const jobs = [];

for (const name of names) {
  const [width, height] = await size(name);
  const widths = widthsFor(name, width);
  if (!TEXTURES[name]) manifest[name] = { width, height, widths };
  for (const value of widths) {
    const target = `${TARGET}/${name}${TEXTURES[name] ? '' : `-${value}`}.webp`;
    const quality = TEXTURES[name] ? 32 : value >= 2880 ? 72 : 80;
    if (process.argv.includes('--force') || !existsSync(target)) {
      jobs.push(['-quiet', '-m', '6', '-sharp_yuv', '-q', String(quality), '-resize', String(value), '0', `${SOURCE}/${name}.webp`, '-o', target]);
    }
  }
}

const workers = Math.max(availableParallelism() - 3, 1);
await Promise.all(Array.from({ length: workers }, async () => {
  while (jobs.length) await run('cwebp', jobs.shift());
}));
await writeFile('src/data/photos.json', `${JSON.stringify(manifest, null, 2)}\n`);
