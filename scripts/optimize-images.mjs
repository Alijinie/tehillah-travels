import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMAGE_ROOT = path.join(ROOT, 'assets/images');
const OPT_ROOT = path.join(IMAGE_ROOT, 'opt');
const MANIFEST_PATH = path.join(ROOT, 'assets/js/image-manifest.js');
const FORCE = process.argv.includes('--force');

const PROFILES = {
  hero: [800, 1280, 1920],
  full: [800, 1280, 1600],
  card: [480, 800, 1280],
  thumb: [480, 800],
  avatar: [160, 480, 800]
};

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function relFromRoot(absPath) {
  return toPosix(path.relative(ROOT, absPath));
}

function readData() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/data.js'), 'utf8'), sandbox, { filename: 'data.js' });
  return sandbox.window.TEHILLAH_DATA || {};
}

function collectSourceImages() {
  const files = ['index.html', 'assets/js/data.js', 'assets/js/map.js', '404.html'];
  const refs = new Set();
  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const text = fs.readFileSync(abs, 'utf8');
    for (const match of text.matchAll(/assets\/images\/[A-Za-z0-9_./-]+\.(?:jpe?g|png|webp)/g)) {
      if (match[0].includes('/opt/')) continue;
      refs.add(match[0]);
    }
  }
  return refs;
}

function addProfile(usage, source, profile) {
  if (!source) return;
  if (!usage.has(source)) usage.set(source, new Set());
  usage.get(source).add(profile);
}

function classifyUsage(data, refs) {
  const usage = new Map();
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  for (const item of data.gallery || []) {
    addProfile(usage, item.thumb, 'thumb');
    addProfile(usage, item.full, 'full');
  }
  for (const item of [...(data.safaris || []), ...(data.rwenzori || [])]) {
    addProfile(usage, item.image, 'card');
    addProfile(usage, item.image, 'hero');
  }
  const lodge = data.lodge || {};
  for (const collection of [lodge.rooms, lodge.highlights, lodge.activities]) {
    for (const item of collection || []) addProfile(usage, item.image, 'card');
  }

  const heroSources = [
    'assets/images/nshara/lodge-exterior.jpg',
    'assets/images/safaris/queen-elizabeth.jpg',
    'assets/images/safaris/rwenzori-hero.jpg',
    'assets/images/safaris/karamojong-festival.jpg',
    'assets/images/about-hero.jpg'
  ];
  for (const source of heroSources) addProfile(usage, source, 'hero');
  for (const match of indexHtml.matchAll(/img:\s*'(assets\/images\/[^']+)'/g)) {
    addProfile(usage, match[1], 'hero');
  }

  addProfile(usage, 'assets/images/nshara/manager1.jpg', 'avatar');

  for (const ref of refs) {
    if (!usage.has(ref)) addProfile(usage, ref, 'card');
  }
  return usage;
}

function widthsFor(profiles, sourceWidth) {
  const maxProfile = Math.max(...[...profiles].map(name => Math.max(...PROFILES[name])));
  const widths = new Set();
  for (const profile of profiles) {
    for (const width of PROFILES[profile] || []) {
      if (width <= sourceWidth) widths.add(width);
    }
  }
  if (sourceWidth <= maxProfile) widths.add(sourceWidth);
  if (!widths.size) widths.add(sourceWidth);
  return [...widths].sort((a, b) => a - b);
}

function outputBaseFor(source) {
  const rel = path.relative(IMAGE_ROOT, path.join(ROOT, source));
  const parsed = path.parse(rel);
  return path.join(OPT_ROOT, parsed.dir, parsed.name);
}

function manifestUrl(source, width, format) {
  const base = outputBaseFor(source);
  return `${relFromRoot(base)}-${width}.${format}`;
}

async function encodeVariant(srcAbs, outAbs, width, format) {
  if (!FORCE && fs.existsSync(outAbs)) {
    const srcMtime = fs.statSync(srcAbs).mtimeMs;
    const outMtime = fs.statSync(outAbs).mtimeMs;
    if (outMtime >= srcMtime) return false;
  }
  let pipeline = sharp(srcAbs).rotate().resize({ width, withoutEnlargement: true });
  if (format === 'avif') pipeline = pipeline.avif({ quality: 50, effort: 2 });
  else if (format === 'webp') pipeline = pipeline.webp({ quality: 72, effort: 2 });
  else pipeline = pipeline.jpeg({ quality: 78, mozjpeg: true, progressive: true });

  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  await pipeline.toFile(outAbs);
  return true;
}

async function main() {
  const data = readData();
  const refs = collectSourceImages();
  const usage = classifyUsage(data, refs);
  const entries = {};
  const sources = [];
  let encoded = 0;
  let skipped = 0;

  for (const source of [...usage.keys()].sort()) {
    const srcAbs = path.join(ROOT, source);
    if (!fs.existsSync(srcAbs)) {
      console.warn(`Skipping missing image reference: ${source}`);
      continue;
    }
    const meta = await sharp(srcAbs).metadata();
    let width = meta.width || 0;
    let height = meta.height || 0;
    if ([5, 6, 7, 8].includes(meta.orientation)) [width, height] = [height, width];

    const widths = widthsFor(usage.get(source), width);
    let fallback = 800;
    if (widths.includes(800)) fallback = 800;
    else if (widths.every(w => w < 800)) fallback = widths[widths.length - 1];
    else fallback = widths.find(w => w >= 800) || widths[widths.length - 1];
    entries[source] = { width, height, widths, fallback };
    sources.push({ source, srcAbs, widths, fallback });
  }

  const tasks = [];
  for (const { source, srcAbs, widths, fallback } of sources) {
    for (const variantWidth of widths) {
      for (const format of ['avif', 'webp']) {
        tasks.push({ srcAbs, source, width: variantWidth, format });
      }
    }
    tasks.push({ srcAbs, source, width: fallback, format: 'jpg' });
  }

  let taskIndex = 0;
  let done = 0;
  async function worker() {
    while (taskIndex < tasks.length) {
      const task = tasks[taskIndex++];
      const outAbs = path.join(ROOT, manifestUrl(task.source, task.width, task.format));
      const changed = await encodeVariant(task.srcAbs, outAbs, task.width, task.format);
      if (changed) encoded += 1;
      else skipped += 1;
      done += 1;
      if (done % 25 === 0 || done === tasks.length) {
        process.stdout.write(`Progress: ${done}/${tasks.length} variants\r`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, tasks.length) }, worker));
  process.stdout.write('\n');

  const lines = Object.entries(entries).map(([source, meta]) => {
    return `  ${JSON.stringify(source)}: ${JSON.stringify(meta)}`;
  });
  const manifest = `window.TEHILLAH_IMAGES = {\n${lines.join(',\n')}\n};\n`;
  fs.writeFileSync(MANIFEST_PATH, manifest);

  let sourceBytes = 0;
  let outputBytes = 0;
  for (const source of Object.keys(entries)) sourceBytes += fs.statSync(path.join(ROOT, source)).size;
  for (const source of Object.keys(entries)) {
    const meta = entries[source];
    for (const width of meta.widths) {
      for (const format of ['avif', 'webp']) {
        const abs = path.join(ROOT, manifestUrl(source, width, format));
        if (fs.existsSync(abs)) outputBytes += fs.statSync(abs).size;
      }
    }
    const fallbackAbs = path.join(ROOT, manifestUrl(source, meta.fallback, 'jpg'));
    if (fs.existsSync(fallbackAbs)) outputBytes += fs.statSync(fallbackAbs).size;
  }
  console.log(`Images: ${Object.keys(entries).length} sources`);
  console.log(`Encoded: ${encoded}, reused: ${skipped}`);
  console.log(`Original bytes: ${(sourceBytes / 1048576).toFixed(1)} MB`);
  console.log(`Generated variants: ${(outputBytes / 1048576).toFixed(1)} MB (all breakpoints/formats)`);
  console.log(`Manifest: ${relFromRoot(MANIFEST_PATH)}`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
