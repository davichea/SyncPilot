const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: false }); // បើក Chrome
  const page = await browser.newPage();                                         // បើក tab ថ្មី
  await page.goto('https://csx.com.kh/en');                                     // ចូលគេហទំព័រ

  // ▼▼▼ សរសេរជំហានរបស់អ្នកនៅទីនេះ (write your steps here) ▼▼▼

  console.log(await page.title());                                              // អានចំណងជើង

  // ▲▲▲ ចប់ (end of your steps) ▲▲▲

  await page.waitForTimeout(3000);                                              // រង់ចាំ ៣ វិនាទី
  await browser.close();                                                        // បិទ Chrome
})();
