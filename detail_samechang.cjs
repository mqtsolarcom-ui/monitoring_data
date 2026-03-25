const fs = require('fs');
const { chromium } = require('playwright');
(async ()=>{
  const conf = fs.readFileSync('/home/jyhming40/.credentials/mypowermanager.conf','utf8');
  const username = (conf.match(/username=(.*)/i) || [])[1];
  const password = (conf.match(/password=(.*)/i) || [])[1];
  const browser = await chromium.launch({args:['--no-sandbox'], headless:true});
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 } });
  const page = await ctx.newPage();
  try { await page.goto('https://mypowermanager.net/02PVI/#/signin', {waitUntil:'networkidle'}); await page.fill('input[name="username"]', username); await page.fill('input[name="password"]', password); await page.click('button[type=submit]'); } catch(e) {}
  await page.waitForTimeout(6000);
  const url = 'https://mypowermanager.net/02PVI/#/station/detail/13007';
  await page.goto(url, {waitUntil:'networkidle'}).catch(()=>{});
  await page.waitForTimeout(4000);
  await page.screenshot({ path: 'monitoring/samechang_detail.png', fullPage: true });
  console.log('saved monitoring/samechang_detail.png');
  await browser.close();
})();