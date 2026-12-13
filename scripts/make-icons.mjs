// Draws the app icon and writes the SVG files to public/icons/.
// The PNGs (apple-touch-icon 180, 192, 512, maskable 512) are made from them with a headless browser:
//   node scripts/make-icons.mjs && node scripts/make-icons.mjs --png
// Design: the lilac of the song card, the black double rule of the masthead with the orange dot that
// glides along it, and three black rounded bars standing for today's hidden headlines.
import { writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const DIR = 'public/icons';
const LILAC = '#D9CCFF', INK = '#111111', POP = '#FF4D2E';

// content drawn on a 512 grid; `k` scales it around the centre (maskable icons keep it inside the safe circle)
const art = (k = 1) => `<g transform="translate(256 256) scale(${k}) translate(-256 -256)">
  <rect x="96" y="120" width="320" height="20" fill="${INK}"/>
  <rect x="96" y="154" width="320" height="7" fill="${INK}"/>
  <circle cx="300" cy="130" r="22" fill="${POP}"/>
  <rect x="96" y="216" width="320" height="44" rx="22" fill="${INK}"/>
  <rect x="96" y="288" width="220" height="44" rx="22" fill="${INK}"/>
  <rect x="96" y="360" width="268" height="44" rx="22" fill="${INK}"/>
</g>`;
const svg = (bg, k) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${bg}${art(k)}</svg>\n`;

const files = {
  'icon.svg': svg(`<rect width="512" height="512" rx="112" fill="${LILAC}"/>`, 1),      // browser tab
  'icon-full.svg': svg(`<rect width="512" height="512" fill="${LILAC}"/>`, 1),            // square, for PNGs
  'icon-maskable.svg': svg(`<rect width="512" height="512" fill="${LILAC}"/>`, 0.78),     // Android crops to a shape
};

await mkdir(DIR, { recursive: true });
for (const [n, s] of Object.entries(files)) await writeFile(`${DIR}/${n}`, s);
console.log('wrote', Object.keys(files).join(', '));

if (process.argv.includes('--png')) {
  const browsers = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
  const bin = browsers.find(existsSync);
  if (!bin) throw new Error('no Chrome or Edge found for --png');
  const jobs = [['icon-full.svg', 'apple-touch-icon.png', 180], ['icon-full.svg', 'icon-192.png', 192],
    ['icon-full.svg', 'icon-512.png', 512], ['icon-maskable.svg', 'icon-maskable-512.png', 512]];
  for (const [src, out, size] of jobs) {
    const page = resolve(DIR, `_render-${size}.html`);
    await writeFile(page, `<!doctype html><style>html,body{margin:0;background:${LILAC}}img{display:block;width:${size}px;height:${size}px}</style><img src="${src}">`);
    execFileSync(bin, ['--headless', '--disable-gpu', '--hide-scrollbars', `--window-size=${size},${size}`,
      `--screenshot=${resolve(DIR, out)}`, pathToFileURL(page).href], { stdio: 'ignore' });
    await import('node:fs/promises').then(f => f.unlink(page));
    console.log('wrote', out);
  }
}
