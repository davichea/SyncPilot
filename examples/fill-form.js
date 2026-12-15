// Demo: fills a web form by itself, then works with files in Windows.
// Run: node examples/fill-form.js
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('@playwright/test');

// ▼▼▼ ប្ដូរទិន្នន័យនៅទីនេះ (change the data here) ▼▼▼
const people = [
  { name: 'Sok', amount: '100' },
  { name: 'Dara', amount: '250' },
  { name: 'Chan', amount: '75' },
];
// ▲▲▲

const output = path.join(__dirname, '..', 'output', 'demo');

(async () => {
  // 1. Web: open the form and fill it, one person at a time
  const browser = await chromium.launch({ channel: 'chrome', headless: false, slowMo: 500 });
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(__dirname, 'demo-form.html')).href);

  for (const person of people) {
    await page.getByLabel('Name').fill(person.name);
    await page.getByLabel('Amount').fill(person.amount);
    await page.getByRole('button', { name: 'Submit' }).click();
  }

  // 2. Windows: save what the page shows, then copy the file to a backup folder
  fs.mkdirSync(path.join(output, 'backup'), { recursive: true });
  const lines = await page.locator('#saved li').allInnerTexts();
  fs.writeFileSync(path.join(output, 'result.txt'), lines.join('\n'), 'utf8');
  fs.copyFileSync(path.join(output, 'result.txt'), path.join(output, 'backup', 'result.txt'));

  await browser.close();
  console.log(`Done. ${lines.length} forms filled. See ${output}`);
})();
