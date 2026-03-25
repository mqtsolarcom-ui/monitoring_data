const fs = require('fs');
const { chromium } = require('playwright');
(async ()=>{
  const conf = fs.readFileSync('/home/jyhming40/.credentials/mypowermanager.conf','utf8');
  const username = (conf.match(/username=(.*)/i) || [])[1];
  const password = (conf.match(/password=(.*)/i) || [])[1];

  const browser = await chromium.launch({args:['--no-sandbox'], headless:true});
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1200 } });
  const page = await ctx.newPage();
  // go to login
  await page.goto('https://mypowermanager.net/02PVI/#/signin', {waitUntil:'networkidle'}).catch(()=>{});
  // try common selectors
  try {
    await page.fill('input[name="username"]', username, {timeout:3000});
    await page.fill('input[name="password"]', password, {timeout:3000});
    await page.click('button[type=submit]');
  } catch (e) {
    // fallback: attempt id-based
    try { await page.fill('#username', username); await page.fill('#password', password); await page.click('#login'); } catch(e){}
  }
  await page.waitForTimeout(5000);
  // navigate to station list
  await page.goto('https://mypowermanager.net/02PVI/#/station/list', {waitUntil:'networkidle'}).catch(()=>{});
  await page.waitForTimeout(3000);

  // try to find station by name
  const searchText = '同昌肉品';
  const content = await page.content();
  if (content.indexOf(searchText) === -1) {
    // try using page.locator to search table rows
    // no-op, will just screenshot list
  } else {
    // attempt to scroll to the element containing the station name
    const el = await page.locator(`text=${searchText}`).first();
    if (await el.count() > 0) {
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      // highlight maybe
    }
  }

  const out = 'monitoring/mypower_samechang.png';
  await page.screenshot({ path: out, fullPage: true });
  console.log('saved', out);
  await browser.close();
})();