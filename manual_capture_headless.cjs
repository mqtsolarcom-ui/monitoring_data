const fs=require('fs');const { chromium } = require('playwright');(async ()=>{const conf=fs.readFileSync('/home/jyhming40/.credentials/mypowermanager.conf','utf8');const username=(conf.match(/username=(.*)/i)||[])[1];const password=(conf.match(/password=(.*)/i)||[])[1];const browser=await chromium.launch({args:['--no-sandbox'], headless:true, slowMo:50});const ctx=await browser.newContext({viewport:{width:1600,height:1200}});const page=await ctx.newPage();try{await page.goto('https://mypowermanager.net/02PVI/#/signin',{waitUntil:'networkidle'});await page.fill('input[name="username"]',username);await page.fill('input[name="password"]',password);await page.click('button[type=submit]');}catch(e){console.error('login error',e);}await page.waitForTimeout(8000);await page.goto('https://mypowermanager.net/02PVI/#/station/list',{waitUntil:'networkidle'}).catch(()=>{});await page.waitForTimeout(4000);
// try typing into visible input fields slowly
const q='同昌';
const inputs = await page.$$('input');
for(const i of inputs){ try{ if (await i.isVisible()){ await i.click(); await i.fill(''); await i.type(q,{delay:100}); await page.keyboard.press('Enter'); await page.waitForTimeout(1500); break;} }catch(e){} }
await page.waitForTimeout(2000);
// try clicking any element that contains the station name
try{ const el = page.locator('text=同昌').first(); if (await el.count()>0){ await el.scrollIntoViewIfNeeded(); await el.click(); await page.waitForTimeout(2000); } }
catch(e){}
await page.screenshot({path:'monitoring/headless_manual_1_list.png', fullPage:true});
await page.waitForTimeout(500);
await page.screenshot({path:'monitoring/headless_manual_2_detail.png', fullPage:true});
// try to click curve tab
try{ const curve = page.locator('text=曲線').first(); if (await curve.count()>0){ await curve.click(); await page.waitForTimeout(1200); await page.screenshot({path:'monitoring/headless_manual_3_curve.png', fullPage:true}); } }
catch(e){}
try{ const inv = page.locator('text=逆變').first(); if (await inv.count()>0){ await inv.click(); await page.waitForTimeout(1200); await page.screenshot({path:'monitoring/headless_manual_4_inverter.png', fullPage:true}); } }
catch(e){}
console.log('headless manual captures done');await browser.close();})();