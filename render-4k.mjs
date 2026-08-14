import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const language = process.argv[2] || 'zh-TW';
const requestedFrame = process.argv[3] === undefined ? null : Number(process.argv[3]);
const out = path.resolve(`render/${language}`);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 3840, height: 2160 }, deviceScaleFactor: 1 });
const source = pathToFileURL(path.resolve('index.html')).href;
await page.goto(`${source}?frame=0&lang=${encodeURIComponent(language)}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.animationReady === true);

const frames = requestedFrame === null ? Array.from({ length: 165 }, (_, frame) => frame) : [requestedFrame];
for (const frame of frames) {
  await page.evaluate((seconds) => window.setAnimationTime(seconds), frame / 30);
  await page.screenshot({ path: path.join(out, `${String(frame).padStart(4, '0')}.png`), omitBackground: true });
}
await browser.close();
console.log(`Rendered ${frames.length} RGBA frame${frames.length === 1 ? '' : 's'} to ${out}`);
