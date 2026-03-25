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
  await page.waitForTimeout(3000);

  const locators = await page.locator('text=陳冠明').elementHandles();
  if (!locators || locators.length===0) { console.log('No elements with 陳冠明 found'); await browser.close(); return; }
  for (const el of locators) {
    // walk up ancestors and search for numeric info inside
    let found=false;
    for (let depth=0; depth<8 && el; depth++) {
      const ancestor = await el.evaluateHandle((node, d)=>{ let n=node; for (let i=0;i<d;i++){ if (!n.parentElement) break; n=n.parentElement;} return n; }, depth);
      const text = await ancestor.evaluate(n=>n.innerText);
      // look for numbers with kW or kWh or digits
      const re = /([0-9]+(?:\.[0-9]+)?\s*(?:kW|KW|kwh|kWh|MWh|kWp|kWp))/g;
      const matches = [];
      let m; while ((m=re.exec(text))!==null) matches.push(m[1]);
      if (matches.length) {
        console.log('Found near depth', depth, ':', matches.join(' | '));
        found=true; break;
      }
    }
    if (!found) console.log('No numeric data located for this occurrence');
  }
  await browser.close();
})();
