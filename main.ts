// Gilded Current is a self-contained static game. This entry program copies its browser-ready
// modules and four authored browser captures into the requested hand-in directory, then writes
// the make.fun dossier using the unchanged kit library. Node 22 can run it without dependencies.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Keep the scorer's limits here so local hand-ins fail with the same caps as the competition.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => { try { return lstatSync(path).isDirectory(); } catch { return false; } };
  const listing = (path: string, shown: string) => { try { return readdirSync(path, { withFileTypes: true }); } catch { found.push(`dossier: ${shown} cannot be read`); return []; } };
  const treeDir = join(dir, root), maxEntries = cap('max_files') ?? Infinity, maxTreeBytes = cap('max_bytes') ?? Infinity, maxPathBytes = cap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!isDirectory(treeDir)) found.push(`dossier: ${root}/ is missing or not a directory`);
  else {
    const files: { path: string; bytes: number }[] = [], directories: string[] = [], longPaths: string[] = [], under = new Map<string, number>(); let entries = 0; const stack = [''];
    while (stack.length) { const rel = stack.pop()!; for (const e of listing(rel ? join(treeDir, rel) : treeDir, rel ? `${root}/${rel}/` : `${root}/`)) { const path = rel ? `${rel}/${e.name}` : e.name, pathBytes = Buffer.byteLength(path); if (pathBytes > maxPathBytes) longPaths.push(`dossier cap: ${root}/${path} is a path of ${n(pathBytes)} bytes (max ${n(maxPathBytes)})`); entries++; const top = path.split('/')[0]!, st = lstatSync(join(treeDir, path)); if (st.isDirectory()) { directories.push(path); stack.push(path); } else if (st.isFile()) files.push({ path, bytes: st.size }); else found.push(`dossier: ${root}/${path} is not a regular file or directory`); if (rel) under.set(top, (under.get(top) ?? 0) + 1); } }
    found.push(...longPaths.slice(0, 5)); if (longPaths.length > 5) found.push(`dossier cap: ... and ${n(longPaths.length - 5)} more long paths`);
    if (entries > maxEntries) found.push(`dossier cap: ${root}/ has ${n(entries)} files and directories (max ${n(maxEntries)})`);
    const total = files.reduce((sum, f) => sum + f.bytes, 0); if (total > maxTreeBytes) found.push(`dossier cap: ${root}/ files total ${n(total)} bytes (max ${n(maxTreeBytes)})`);
    const index = files.find(f => f.path === 'index.html'); if (directories.includes('index.html')) found.push(`dossier: ${root}/index.html is a directory`); else if (!index) found.push(`dossier: ${root}/index.html is missing`); else if (index.bytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: ${root}/index.html is ${n(index.bytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  }
  const shotsDir = join(dir, 'screenshots'), maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES), maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDirectory(shotsDir)) found.push('dossier: screenshots/ is missing'); else { const shots = listing(shotsDir, 'screenshots/').filter(e => e.isFile() && !e.name.startsWith('.')).map(e => e.name).sort(); if (!shots.length) found.push('dossier: screenshots/ is empty'); if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${n(shots.length)} files (max ${n(maxShots)})`); const png = Buffer.from([137,80,78,71,13,10,26,10]); for (const name of shots) { const path = join(shotsDir, name), bytes = lstatSync(path).size; if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`dossier: screenshots/${name} has an invalid name`); if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${n(bytes)} bytes (max ${n(maxShotBytes)})`); const head = Buffer.alloc(8), fd = openSync(path, 'r'); try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); } if (!head.equals(png) && !(head[0] === 255 && head[1] === 216 && head[2] === 255)) found.push(`dossier: screenshots/${name} is not PNG or JPEG`); } }
  return found;
}
function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: Error): string { let found: string[] = []; try { found = dossierRefusals(dir, root, caps); } catch {} return found.length ? [`main.ts: buildDossier refused the entry (${found.length}):`, ...found.map(line => `  ${line}`), `(first refusal: ${err.message})`].join('\n') : `main.ts: no dossier.json written: ${err.message}`; }
