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

  // 1) station list
  await page.goto('https://mypowermanager.net/02PVI/#/station/list', {waitUntil:'networkidle'}).catch(()=>{});
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'monitoring/samechang_1_station_list.png', fullPage: true });

  // 2) station detail
  const detailUrl = 'https://mypowermanager.net/02PVI/#/station/detail/13007';
  await page.goto(detailUrl, {waitUntil:'networkidle'}).catch(()=>{});
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'monitoring/samechang_2_detail.png', fullPage: true });

  // 3) try to open curve/chart area (look for buttons or tabs)
  try {
    const curveTab = page.locator('text=曲線').first();
    if (await curveTab.count() > 0) { await curveTab.click(); await page.waitForTimeout(1500); }
  } catch(e){}
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'monitoring/samechang_3_curve.png', fullPage: true });

  // 4) try to show inverter list (look for 逆變 or inverter)
  try {
    const invTab = page.locator('text=逆變').first();
    if (await invTab.count() > 0) { await invTab.click(); await page.waitForTimeout(1200); }
  } catch(e){}
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'monitoring/samechang_4_inverters.png', fullPage: true });

  console.log('saved 4 screenshots');
  await browser.close();
})();