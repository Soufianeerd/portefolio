// Rendu image par image de gestionavis.html en MP4 (Chrome + ffmpeg déjà présents).
// Usage : node render.mjs <chemin-playwright-core> <portrait|land> <sortie.mp4>
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
const [pw, fmt, out] = process.argv.slice(2);
const m = await import(pathToFileURL(path.join(pw, 'index.mjs')).href); const chromium = m.chromium || m.default.chromium;
const land = fmt === 'land', W = land ? 1920 : 1080, H = land ? 1080 : 1920, FPS = 30;
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.goto(pathToFileURL(path.join(here, 'gestionavis.html')).href + '?r=1' + (land ? '&f=land' : ''));
await p.evaluate(() => document.fonts.ready);
const dur = await p.evaluate(() => window.DUR);
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
for (let i = 0; i < dur * FPS; i++) {
  await p.evaluate(t => window.render(t), i / FPS);
  ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 92 }));
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
console.log('ok', out);
