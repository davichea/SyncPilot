// Makes the PNG icons from assets/icon.svg. Run after changing it: npm run icons
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

const assets = path.join(__dirname, '..', 'assets');
const dot = '<circle cx="24.500" cy="24.500" r="6.500" fill="#22c55e" stroke="#fff" stroke-width="2"/>';
// Windows picks the right size for the screen from the @ names.
const sizes = { '': 16, '@1.25x': 20, '@1.5x': 24, '@2x': 32 };

(async () => {
  const svg = fs.readFileSync(path.join(assets, 'icon.svg'), 'utf8');
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();

  async function draw(name, content, size) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${content}`);
    await page.screenshot({ path: path.join(assets, name), omitBackground: true });
  }

  await draw('icon.png', svg, 256);
  for (const [suffix, size] of Object.entries(sizes)) {
    await draw(`tray${suffix}.png`, svg, size);
    await draw(`tray-busy${suffix}.png`, svg.replace('</svg>', `${dot}</svg>`), size);
  }
  await browser.close();
})();
