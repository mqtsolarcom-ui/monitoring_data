const fs = require('fs');
const { chromium } = require('playwright');
(async ()=>{
  const conf = fs.readFileSync('/home/jyhming40/.credentials/mypowermanager.conf','utf8');
  const username = (conf.match(/username=(.*)/i) || [])[1];
  const password = (conf.match(/password=(.*)/i) || [])[1];
  const browser = await chromium.launch({args:['--no-sandbox'], headless:true});
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 } });
  const page = await ctx.newPage();
  await page.goto('https://mypowermanager.net/02PVI/#/signin', {waitUntil:'networkidle'}).catch(()=>{});
  try { await page.fill('input[name="username"]', username); await page.fill('input[name="password"]', password); await page.click('button[type=submit]'); } catch(e) {}
  await page.waitForTimeout(6000);
  await page.goto('https://mypowermanager.net/02PVI/#/station/list', {waitUntil:'networkidle'}).catch(()=>{});
  await page.waitForTimeout(3000);
  const searchText = '同昌肉品';
  const el = page.locator(`text=${searchText}`).first();
  if (await el.count() > 0) {
    const box = await el.boundingBox();
    if (box) {
      const pad = 20;
      const clip = { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: Math.min(1600, box.width + pad*2), height: Math.min(1200, box.height + pad*2) };
      await page.screenshot({ path: 'monitoring/samechang_crop.png', clip });
      console.log('saved monitoring/samechang_crop.png');
    } else {
      await page.screenshot({ path: 'monitoring/samechang_full.png', fullPage: true });
      console.log('element has no box; saved full page as monitoring/samechang_full.png');
    }
  } else {
    await page.screenshot({ path: 'monitoring/samechang_notfound.png', fullPage: true });
    console.log('station text not found; saved full page as monitoring/samechang_notfound.png');
  }
  await browser.close();
})();