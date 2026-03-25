const fs = require('fs');const { chromium } = require('playwright');(async ()=>{const conf=fs.readFileSync('/home/jyhming40/.credentials/mypowermanager.conf','utf8');const username=(conf.match(/username=(.*)/i)||[])[1];const password=(conf.match(/password=(.*)/i)||[])[1];const browser=await chromium.launch({args:['--no-sandbox'], headless:true});const ctx=await browser.newContext({viewport:{width:1600,height:1200}});const page=await ctx.newPage();try{await page.goto('https://mypowermanager.net/02PVI/#/signin',{waitUntil:'networkidle'});await page.fill('input[name="username"]',username);await page.fill('input[name="password"]',password);await page.click('button[type=submit]');}catch(e){}await page.waitForTimeout(8000);await page.goto('https://mypowermanager.net/02PVI/#/station/list',{waitUntil:'networkidle'}).catch(()=>{});await page.waitForTimeout(4000);
const q='同昌';
try{ // try filling search in multiple ways
 const attempts=['input[type=search]','input[placeholder*="搜尋"]','input[placeholder*="Search"]','input[aria-label*="search"]','input.q-search','input#search'];
 for(const s of attempts){ try{ const el=page.locator(s).first(); if(await el.count()>0){ await el.fill(q); await page.keyboard.press('Enter'); await page.waitForTimeout(2000); break; } }catch(e){} }
 // fallback: type into the first visible input
 const inputs = await page.locator('input').elementHandles(); for(const handle of inputs){ try{ const visible = await handle.isVisible(); if(visible){ await handle.type(q,{delay:50}); await page.keyboard.press('Enter'); await page.waitForTimeout(1500); break; } }catch(e){} }
}catch(e){}
await page.waitForTimeout(2000);
// try to find anchor with station id or station detail in href
let clicked=false;
try{
 const anchors = await page.$$eval('a[href]', as => as.map(a=> ({href:a.getAttribute('href'), text:a.innerText})) );
 for(const a of anchors){ if(a.href && (a.href.includes('13007') || a.href.includes('station/detail') || a.href.includes('/station/'))){ try{ await page.locator(`a[href="${a.href}"]`).first().click(); clicked=true; break;}catch(e){} } }
}catch(e){}
if(!clicked){ // try clicking text
 try{ const t = page.locator('text=同昌').first(); if(await t.count()>0){ await t.click(); clicked=true; } }catch(e){}
}
await page.waitForTimeout(3000);
if(!clicked){ await page.screenshot({path:'monitoring/robust_notfound.png', fullPage:true}); console.log('not found'); await browser.close(); return; }
await page.screenshot({path:'monitoring/robust_detail.png', fullPage:true});
// try curve and inverter tabs
try{ const curve = page.locator('text=曲線').first(); if(await curve.count()>0){ await curve.click(); await page.waitForTimeout(1200); await page.screenshot({path:'monitoring/robust_curve.png', fullPage:true}); } }
catch(e){}
try{ const inv = page.locator('text=逆變').first(); if(await inv.count()>0){ await inv.click(); await page.waitForTimeout(1200); await page.screenshot({path:'monitoring/robust_inverters.png', fullPage:true}); } }
catch(e){}
console.log('done'); await browser.close();})();