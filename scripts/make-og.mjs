// Draws the link-preview image shown when the site is shared (public/og.png, 1200x630) with a headless browser:
//   node scripts/make-og.mjs
// Same look as the home screen: lilac card, the double rule with the orange dot, three black bars for today's
// hidden headlines, and the catchphrase. No real headlines are drawn (they are never republished).
import { writeFile, unlink } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = resolve('public/og.png'), PAGE = resolve('public/_og.html');
const html = `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@700;900&family=Space+Grotesk:wght@700&display=block" rel="stylesheet">
<style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#f7f4ec;color:#111;font-family:"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic UI",sans-serif}
.wrap{position:absolute;inset:0;padding:54px 64px}
.logo{font:700 92px/1 "Space Grotesk",sans-serif;letter-spacing:-.04em}
.rule{position:relative;margin-top:22px;height:22px}
.rule i{position:absolute;left:0;right:0;background:#111}
.rule .a{top:2px;height:7px}.rule .b{top:16px;height:3px}
.rule .dot{position:absolute;top:-8px;left:58%;width:26px;height:26px;border-radius:50%;background:#FF4D2E}
.card{position:absolute;left:64px;right:64px;top:226px;bottom:54px;background:#D9CCFF;border-radius:40px;padding:42px 48px}
.tag{display:inline-block;transform:rotate(-4deg);background:#DDF65B;border:3px solid #111;border-radius:999px;padding:4px 22px;font-size:30px;font-weight:900}
.copy{margin-top:22px;font-size:50px;font-weight:900;line-height:1.25}
.copy em{font-style:normal;color:#D23A1B}
.bars{position:absolute;right:48px;top:46px;width:360px}
.bars i{display:block;height:44px;border-radius:22px;background:#111;margin-bottom:26px}
.bubble{position:absolute;right:30px;bottom:40px;transform:rotate(3deg);background:#fff;border:3px solid #111;border-radius:26px;padding:14px 22px;font-size:30px;font-weight:900}
.bubble em{font-style:normal;color:#D23A1B}
.sub{position:absolute;left:48px;bottom:40px;font-size:28px;font-weight:700}
</style>
<div class="wrap">
 <div class="logo">Daily Beat</div>
 <div class="rule"><i class="a"></i><i class="b"></i><span class="dot"></span></div>
</div>
<div class="card">
 <span class="tag">ニュース×音ゲー</span>
 <div class="copy">毎日1分、<br>たたいて見出しを<em>めくれ！</em></div>
 <div class="bars"><i style="width:100%"></i><i style="width:70%"></i><i style="width:85%"></i></div>
 <div class="sub">曲は毎日自動生成 · 本番は1日1回</div>
</div>`;

const browsers = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const bin = browsers.find(existsSync);
if (!bin) throw new Error('no Chrome or Edge found');
await writeFile(PAGE, html);
execFileSync(bin, ['--headless', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,630', '--virtual-time-budget=5000',
  `--screenshot=${OUT}`, pathToFileURL(PAGE).href], { stdio: 'ignore' });
await unlink(PAGE);
console.log('wrote public/og.png');
