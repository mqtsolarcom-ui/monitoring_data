const fs = require('fs');
const { chromium } = require('playwright');

const CREDENTIALS_FILE = '/home/jyhming40/.credentials/mypowermanager.conf';
const OUTPUT_FILE = '/home/jyhming40/.openclaw/workspace/monitoring/mypower_deep_status.latest.json';

(async () => {
  console.log('=== Starting mypower check with all stations ===');
  
  const conf = fs.readFileSync(CREDENTIALS_FILE, 'utf8');
  const username = (conf.match(/username=(.*)/i) || [])[1];
  const password = (conf.match(/password=(.*)/i) || [])[1];

  if (!username || !password) {
    console.error('Missing credentials');
    process.exit(1);
  }

  const browser = await chromium.launch({ args: ['--no-sandbox'], headless: true });
  const page = await browser.newPage();

  try {
    console.log('1. Loading login page...');
    await page.goto('https://mypowermanager.net/02PVI/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000);

    console.log('2. Logging in...');
    const inputs = await page.$$('input');
    await inputs[0].fill(username);
    await inputs[1].fill(password);
    await page.click('button.ant-btn-primary');

    await page.waitForTimeout(15000);
    console.log('3. Logged in, URL:', page.url());

    await page.goto('https://mypowermanager.net/02PVI/#/station/list', { waitUntil: 'networkidle' });
    await page.waitForTimeout(10000);

    const allStations = [];
    
    const parseStationData = () => {
      const stations = [];
      const rows = document.querySelectorAll('tr.ant-table-row');
      rows.forEach(row => {
        const cells = row.querySelectorAll('td.ant-table-cell');
        if (cells.length < 9) return;
        
        // cell[0]: empty
        // cell[1]: Status (Normal / Warning / Error)
        const statusText = cells[1].textContent.trim().toLowerCase();
        let status = 'offline';
        if (statusText.includes('normal')) status = 'online';
        else if (statusText.includes('warning')) status = 'warning';
        else if (statusText.includes('error')) status = 'error';
        
        // cell[2]: Station Name (fullName)
        const fullName = cells[2].textContent.trim();
        const nameMatch = fullName.match(/\[([^\]]+)\]/);
        const name = nameMatch ? nameMatch[0] : fullName.substring(0, 10);
        
        // cell[3]: E-Today (今日發電量)
        const eTodayMatch = cells[3].textContent.match(/([\d.]+)/);
        const eTodayKWh = eTodayMatch ? parseFloat(eTodayMatch[1]) : 0;
        
        // cell[4]: E-Total (總發電量) - 格式如 "41.41k kWh"
        const eTotalText = cells[4].textContent.replace('kWh', '').trim();
        const eTotalMatch = eTotalText.match(/([\d.]+)/);
        let eTotalWh = 0;
        if (eTotalMatch) {
          const val = parseFloat(eTotalMatch[1]);
          if (eTotalText.includes('k')) eTotalWh = val * 1000;
          else if (eTotalText.includes('M')) eTotalWh = val * 1000000;
          else eTotalWh = val;
        }
        
        // cell[5]: Power (功率)
        const powerMatch = cells[5].textContent.match(/([\d.]+)/);
        const currPacKW = powerMatch ? parseFloat(powerMatch[1]) : 0;
        
        // cell[6]: PR(%)
        const prMatch = cells[6].textContent.match(/([\d.]+)/);
        const prPercent = prMatch ? parseFloat(prMatch[1]) : 0;
        
        // cell[7]: kWh/kWp (平均發電量)
        const avgMatch = cells[7].textContent.match(/([\d.]+)/);
        const avgKwhPerKwp = avgMatch ? parseFloat(avgMatch[1]) : 0;
        
        // cell[8]: Inverter Number (設備數量)
        const inverterMatch = cells[8].textContent.match(/(\d+)/);
        const inverterCount = inverterMatch ? parseInt(inverterMatch[1]) : 0;
        
        if (fullName && fullName.includes('[')) {
          stations.push({
            status: status,
            name: name,
            fullName: fullName,
            eTodayKWh: eTodayKWh,
            eTotalWh: eTotalWh,
            currPacKW: currPacKW,
            prPercent: prPercent,
            avgKwhPerKwp: avgKwhPerKwp,
            inverterCount: inverterCount
          });
        }
      });
      return stations;
    };
    
    // Get page 1
    let stationData = await page.evaluate(parseStationData);
    allStations.push(...stationData);
    console.log(`Page 1: ${stationData.length} stations`);

    // Click page 2 and wait for response
    try {
      await page.locator('.ant-pagination-item').nth(1).click();
      await page.waitForResponse(r => r.url().includes('station') && r.status() === 200, {timeout: 30000}).catch(()=>{});
      await page.waitForTimeout(8000);
      
      stationData = await page.evaluate(parseStationData);
      allStations.push(...stationData);
      console.log(`Page 2: ${stationData.length} stations`);
    } catch(e) {
      console.log('No page 2 or error:', e.message);
    }

    console.log(`\n=== Total: ${allStations.length} stations ===`);

    const now = new Date(new Date().getTime() + 8 * 60 * 60 * 1000).toISOString().replace('Z', '+08:00');
    let totalCurrPac = 0;
    let totalEToday = 0;
    let totalETotal = 0;
    let totalInverters = 0;
    let onlineCount = 0;
    let warningCount = 0;
    let errorCount = 0;
    
    allStations.forEach(s => {
      totalCurrPac += s.currPacKW;
      totalEToday += s.eTodayKWh;
      totalETotal += s.eTotalWh;
      totalInverters += s.inverterCount;
      if (s.status === 'online') onlineCount++;
      else if (s.status === 'warning') warningCount++;
      else if (s.status === 'error') errorCount++;
    });

    const result = {
      generatedAt: now,
      fleet: {
        stationCount: allStations.length,
        inverterCount: totalInverters,
        staleInverterCount: 0,
        currPacMW: totalCurrPac / 1000,
        eTodayMWh: totalEToday / 1000,
        eTotalGWh: totalETotal / 1000000,
        greenLight: onlineCount,
        yellowLight: warningCount,
        redLight: errorCount
      },
      stations: allStations.map(s => ({
        status: s.status,
        stationName: s.name,
        fullName: s.fullName || '',
        eTodayKWh: s.eTodayKWh,
        eTotalWh: s.eTotalWh,
        currPacKW: s.currPacKW,
        prPercent: s.prPercent,
        avgKwhPerKwp: s.avgKwhPerKwp,
        inverterCount: s.inverterCount
      }))
    };

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(result, null, 2));
    console.log(`Saved to ${OUTPUT_FILE}`);
    console.log(`Total currPac: ${totalCurrPac.toFixed(2)} kW, eToday: ${totalEToday.toFixed(2)} kWh, eTotal: ${(totalETotal/1000000).toFixed(2)} GWh`);
    console.log(`Status: ${onlineCount} online, ${warningCount} warning, ${errorCount} error`);

    console.log('\n=== All Stations ===');
    allStations.forEach(s => {
      console.log(`${s.status} | ${s.fullName} | ${s.currPacKW} kW | ${s.eTodayKWh} kWh | ${s.eTotalWh/1000000} MWh | PR:${s.prPercent}% | ${s.inverterCount}台`);
    });

  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await browser.close();
    console.log('=== Done ===');
  }
})();
