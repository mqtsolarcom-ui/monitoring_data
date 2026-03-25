const fs = require('fs');
const { chromium } = require('playwright');
(async ()=>{
  const conf = fs.readFileSync('/home/jyhming40/.credentials/auo.conf','utf8');
  const username = conf.match(/username=(.*)/i)[1].trim();
  const password = conf.match(/password=(.*)/i)[1].trim();
  const browser = await chromium.launch({args:['--no-sandbox'], headless:true});
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('https://gms.auo.com/MvcWebPortal/Login');
  await page.fill('#Act', username).catch(()=>{});
  await page.fill('#Psw', password).catch(()=>{});
  await Promise.all([page.click('#loginBtn'), page.waitForNavigation({timeout:15000})]).catch(()=>{});

  await page.goto('https://gms.auo.com/MvcWebPortal/Allsystem/index?page=allsystem', {waitUntil:'networkidle'});
  await page.waitForTimeout(2000);
  // find row that contains 陳冠明, then click the '進入' button in that row
  const rows = await page.4157042('tr');
  let clicked=false;
  for (const r of rows) {
    const txt = (await r.innerText()).replace(/\n/g,' ');
    if (txt.includes('陳冠明')) {
      // try find button with text 進入 inside this row
      const btn = await r.;
      if (btn) {
        await Promise.all([btn.click(), page.waitForNavigation({timeout:15000})]).catch(()=>{});
        clicked=true; break;
      }
      // else try any button in row
      const anyBtn = await r.;
      if (anyBtn) { await Promise.all([anyBtn.click(), page.waitForNavigation({timeout:15000})]).catch(()=>{}); clicked=true; break; }
    }
  }
  if (!clicked) { console.log('未找到包含 陳冠明 的列或進入按鈕'); await browser.close(); return; }
  await page.waitForTimeout(2000);
  const body = await page.innerText('body');
  const curr = (body.match(/([0-9]+(?:\.[0-9]+)?)(?:\s)?kW/i) || [])[1] || null;
  const today = (body.match(/([0-9]+(?:\.[0-9]+)?)(?:\s)?kWh/i) || [])[1] || null;
  console.log('currPac (kW):', curr || 'N/A');
  console.log('eToday (kWh):', today || 'N/A');
  await browser.close();
})();
