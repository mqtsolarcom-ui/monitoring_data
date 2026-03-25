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

  await page.goto('https://gms.auo.com/MvcWebPortal/Allsystem/index?page=allsystem',{waitUntil:'networkidle'});
  await page.waitForTimeout(2000);
  const els = await page.locator('text=陳冠明').elementHandles();
  if (!els || els.length===0) { console.log('找不到 陳冠明'); await browser.close(); return; }
  let success=false;
  for (const el of els) {
    // find nearest ancestor tr
    const rowHandle = await el.evaluateHandle((n)=>{ let cur=n; for(let i=0;i<10;i++){ if(!cur) break; if(cur.tagName && cur.tagName.toLowerCase()==='tr') return cur; cur=cur.parentElement;} return cur; });
    if (!rowHandle) continue;
    // try to find a button with text 進入 inside the row
    const enterBtn = await rowHandle.asElement().;
    if (enterBtn) {
      await Promise.all([enterBtn.click(), page.waitForNavigation({timeout:15000})]).catch(()=>{});
      success=true; break;
    }
    // fallback: click first link inside row
    const link = await rowHandle.asElement().;
    if (link) { await Promise.all([link.click(), page.waitForNavigation({timeout:15000})]).catch(()=>{}); success=true; break; }
  }
  if (!success) { console.log('找不到進入按鈕或點擊失敗'); await browser.close(); return; }
  await page.waitForTimeout(2000);
  const body = await page.innerText('body');
  const curr = (body.match(/([0-9]+(?:\.[0-9]+)?)\s*kW/i)||[])[1]||null;
  const today = (body.match(/([0-9]+(?:\.[0-9]+)?)\s*kWh/i)||[])[1]||null;
  console.log('currPac (kW):', curr||'N/A');
  console.log('eToday (kWh):', today||'N/A');
  await browser.close();
})();
