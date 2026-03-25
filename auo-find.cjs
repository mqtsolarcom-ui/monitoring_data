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
  // after login, go to allsystem
  await page.goto('https://gms.auo.com/MvcWebPortal/Allsystem/index?page=allsystem', {waitUntil:'networkidle'});
  await page.waitForTimeout(3000);
  const content = await page.content();
  const matches = [];
  const re = /([\u4e00-\u9fff]{2,6}[^<]{0,60}陳冠明[^<]{0,60})/g;
  let m;
  while ((m = re.exec(content)) !== null) matches.push(m[1]);
  if (matches.length===0) console.log('No matches for 陳冠明 in retrieved page content.');
  else { console.log('Found matches:'); matches.forEach(s=>console.log('-', s)); }
  await browser.close();
})();
