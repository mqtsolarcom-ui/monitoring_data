const fs = require('fs');
const { chromium } = require('playwright');
(async ()=>{
  const conf = fs.readFileSync('/home/jyhming40/.credentials/auo.conf','utf8');
  const username = conf.match(/username=(.*)/i)[1].trim();
  const password = conf.match(/password=(.*)/i)[1].trim();
  const url = 'https://gms.auo.com/MvcWebPortal/Overview/index?plantno=W9Gu1ka6aRt%2FjwyOwz3fxQDzKmh1sPQG&historical=true';
  const browser = await chromium.launch({args:['--no-sandbox'], headless:true});
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('https://gms.auo.com/MvcWebPortal/Login');
  await page.fill('#Act', username).catch(()=>{});
  await page.fill('#Psw', password).catch(()=>{});
  await Promise.all([page.click('#loginBtn'), page.waitForNavigation({timeout:15000})]).catch(()=>{});
  await page.goto(url, {waitUntil:'networkidle'});
  await page.waitForTimeout(3000);
  const text = await page.innerText('body');
  // search for patterns like current power and today energy
  const curr = (text.match(/([0-9]+(?:\.[0-9]+)?)(?:\s)?kW/i) || []).slice(1,2);
  const today = (text.match(/([0-9]+(?:\.[0-9]+)?)(?:\s)?kWh/i) || []).slice(1,2);
  console.log('raw excerpt (first 500 chars):');
  console.log(text.slice(0,500));
  console.log('extracted currPac (kW):', curr[0]||'N/A');
  console.log('extracted eToday (kWh):', today[0]||'N/A');
  await browser.close();
})();
