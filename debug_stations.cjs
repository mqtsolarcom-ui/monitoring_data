const fs = require('fs');
const { chromium } = require('playwright');

const CREDENTIALS_FILE = '/home/jyhming40/.credentials/mypowermanager.conf';

(async () => {
  const conf = fs.readFileSync(CREDENTIALS_FILE, 'utf8');
  const username = (conf.match(/username=(.*)/i) || [])[1];
  const password = (conf.match(/password=(.*)/i) || [])[1];

  const browser = await chromium.launch({ args: ['--no-sandbox'], headless: true });
  const page = await browser.newPage();

  await page.goto('https://mypowermanager.net/02PVI/', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  const inputs = await page.$$('input');
  await inputs[0].fill(username);
  await inputs[1].fill(password);
  await page.click('button.ant-btn-primary');

  await page.waitForTimeout(15000);
  await page.goto('https://mypowermanager.net/02PVI/#/station/list', { waitUntil: 'networkidle' });
  await page.waitForTimeout(10000);

  const html = await page.content();
  fs.writeFileSync('/tmp/mypower_debug.html', html);
  console.log('HTML saved');

  await browser.close();
})();
