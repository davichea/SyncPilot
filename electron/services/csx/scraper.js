// Opens csx.com.kh in Google Chrome, clicks through the menu and saves the text.
// Used by the desktop app. It also runs alone: npm run scrape
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const { HOME, PAGES } = require('./pages');

// CSX_OUTPUT lets the tests use their own file.
const OUTPUT = process.env.CSX_OUTPUT || path.join(__dirname, '..', '..', '..', 'output', 'csx-info.txt');

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(2000);
  // Tables show this text until their data arrives, so wait for it to go.
  await page
    .waitForFunction(() => !document.body.innerText.includes('No available options'), null, { timeout: 15000 })
    .catch(() => {});
}

async function openPage(page, { menu, url }) {
  if (menu.length === 0) {
    await page.goto(HOME, { waitUntil: 'domcontentloaded' });
    return 'opened';
  }
  const [top, leaf] = menu;
  const target = HOME + url;
  try {
    // Click the top menu to open it, then click the entry inside it.
    const topItem = page.locator('li.p-menuitem[aria-haspopup]').filter({ has: page.getByText(top, { exact: true }) }).first();
    await topItem.locator('a').first().click({ timeout: 5000 });
    const entries = topItem.locator(`li[aria-label="${leaf}"] a`);
    // Some names appear twice (stock and bond); the first one is the stock page.
    await entries.first().click({ timeout: 5000 });
    await page.waitForURL(target, { timeout: 5000 });
    return 'clicked';
  } catch {
    await page.goto(target, { waitUntil: 'domcontentloaded' });
    return 'opened by address';
  }
}

// Turns every table into one line per row, with columns separated by " | ".
async function readText(page) {
  return page.evaluate(() => {
    for (const table of document.querySelectorAll('table')) {
      const lines = [...table.rows]
        .map((row) => [...row.cells].map((cell) => cell.innerText.replace(/\s+/g, ' ').trim()))
        .filter((cells) => cells.some(Boolean))
        .map((cells) => cells.join(' | '));
      const block = document.createElement('pre');
      block.textContent = lines.join('\n');
      table.replaceWith(block);
    }
    return document.body.innerText;
  });
}

// Keeps only the page content: no top menu, side menu, footer or calendar.
function clean(text, heading) {
  const menuEnd = 'Education & Publication\nNews\n';
  const start = text.indexOf(menuEnd);
  let body = start >= 0 ? text.slice(start + menuEnd.length) : text;
  const footer = body.lastIndexOf('CSX Building, St.');
  if (footer > 0) body = body.slice(0, footer);
  if (heading) {
    const at = body.lastIndexOf(`\n${heading}\n`);
    if (at >= 0) body = body.slice(at + 1);
  } else {
    // Home page: skip the scrolling price ticker and the calendar.
    body = body.slice(Math.max(body.indexOf('CSX INDEX'), 0)).split('Stock Calendar\nBond Calendar')[0];
  }
  return body.replace(/[ \t\u00a0]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

// onStep tells the caller which page is being read.
async function scrapeCsx(onStep = () => {}, output = OUTPUT) {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: process.env.HEADLESS === '1',
    slowMo: 300,
  });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const sections = [`CSX - Cambodia Securities Exchange\nSource: ${HOME}\nSaved: ${new Date().toLocaleString('en-GB')}`];

  let read = 0;
  try {
  for (const [index, item] of PAGES.entries()) {
    onStep({ index, total: PAGES.length, name: item.name });
    try {
      const how = await openPage(page, item);
      await settle(page);
      const text = clean(await readText(page), item.menu.at(-1));
      sections.push(`${'='.repeat(70)}\n${item.name.toUpperCase()}\n${page.url()}\n${'='.repeat(70)}\n\n${text}`);
      read += 1;
      console.log(`OK   ${item.name} (${how}, ${text.length} characters)`);
    } catch (error) {
      sections.push(`${item.name.toUpperCase()}\nCould not read this page.`);
      console.log(`FAIL ${item.name}: ${error.message.split('\n')[0]}`);
    }
  }

  if (read === 0) throw new Error('Could not read the CSX website. Check your internet connection.');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  // The BOM lets Notepad show Khmer text correctly.
  const content = sections.join('\n\n') + '\n';
  fs.writeFileSync(output, '\ufeff' + content, 'utf8');
  console.log(`Saved: ${output}`);
  return content;
  } finally {
    await browser.close();
  }
}

module.exports = { scrapeCsx, OUTPUT };

if (require.main === module) {
  scrapeCsx().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
