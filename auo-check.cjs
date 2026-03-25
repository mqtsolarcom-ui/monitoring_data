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
  const content = await page.content();
  if (/Login|登入|Account|Password|Incorrect account|incorrect password/i.test(content) && content.length<50000) {
    console.log('AUO login likely failed or still on login page.');
  } else {
    console.log('AUO login appears successful — dashboard content fetched.');
  }
  await browser.close();
})();
