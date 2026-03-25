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
  try { await page.fill('#Act', username); } catch(e){}
  try { await page.fill('#Psw', password); } catch(e){}
  try { await Promise.all([page.click('#loginBtn'), page.waitForNavigation({timeout:15000})]); } catch(e){}
  await page.goto('https://gms.auo.com/MvcWebPortal/Allsystem/index?page=allsystem', {waitUntil:'networkidle'});
  await page.waitForTimeout(3000);
  const content = await page.content();
  const idxs = [];
  const reMatch = /([\u4e00-\u9fff]{1,10}[^<]{0,60}陳冠明[^<]{0,60})/g;
  let m; while ((m=reMatch.exec(content))!==null) idxs.push({snippet:m[1], index:m.index});
  if (idxs.length===0) { console.log('No matches'); await browser.close(); return; }
  for (const it of idxs) {
    const start = Math.max(0, it.index-200);
    const end = Math.min(content.length, it.index+200);
    const slice = content.slice(start,end);
    const numMatches = [];
    const reNum = /([0-9]+(?:\.[0-9]+)?\s*(?:kW|KW|kwh|kWh|MWh|kWp|kWp))/g;
    let n; while ((n=reNum.exec(slice))!==null) numMatches.push(n[1]);
    console.log('SNIPPET:', it.snippet);
    if (numMatches.length) console.log('Nearby numbers:', numMatches.join(' | ')); else console.log('No nearby numeric matches found');
  }
  await browser.close();
})();
