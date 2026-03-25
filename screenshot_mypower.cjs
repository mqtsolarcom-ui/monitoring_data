const fs = require('fs');
const { chromium } = require('playwright');
(async ()=>{
  const conf = fs.readFileSync('/home/jyhming40/.credentials/mypowermanager.conf','utf8');
  const username = (conf.match(/username=(.*)/i) || [])[1];
  const password = (conf.match(/password=(.*)/i) || [])[1];

  const browser = await chromium.launch({args:['--no-sandbox'], headless:true});
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('https://mypowermanager.net/02PVI/#/station/list', {waitUntil:'networkidle'});
  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'monitoring/mypower_screenshot.png', fullPage: true });
  console.log('screenshot saved: monitoring/mypower_screenshot.png');
  await browser.close();
})();