監控腳本 (簡易說明)

目錄：/home/jyhming40/.openclaw/workspace/monitoring/

主要腳本：
- auo-check.cjs            : AUO 登入並簡單檢查（測試登入）
- auo-plant.cjs            : 以指定 plant overview URL 抓取該案場的 currPac / eToday
- auo-find.cjs             : 在 AUO 全站搜尋特定關鍵字（例：陳冠明）
- auo-dom-extract.cjs     : 嘗試在 AUO 頁面 DOM 中擷取與關鍵字相關的數值
- auo-enter-extract.cjs   : 在 Allsystem 頁面點 "進入" 再抓 overview（互動式）
- auo-scan-all.cjs        : 嘗試抓取 AUO 上所有 plant 的 overview 並輸出 JSON
- mypower-check.cjs       : mypower（新望）快速檢查腳本
- mypower_deep_status.latest.json : mypower 詳細狀態（範例輸出）

執行前準備：
- 確認憑證已放在 /home/jyhming40/.credentials/ 下（mypowermanager.conf、auo.conf）
  - 檔案格式：
    username=YOUR_USER
    password=YOUR_PASSWORD
- 確認 Playwright 已安裝及其瀏覽器已用 npx playwright install 安裝

如何執行（在 mqtserver 上，以 jyhming40 身份）：
1) 測試 AUO 登入：
   cd /home/jyhming40/monitoring
   node auo-check.cjs
   查看日誌： cat auo-check.log

2) 抓取單一 plant（以 URL）：
   node auo-plant.cjs
   會在 logs 中輸出結果（或寫入 auo-plant.log）

3) 搜尋特定關鍵字（例：陳冠明）：
   node auo-find.cjs
   查看結果： cat auo-find.log

4) 抓全部 plant（一次性測試）：
   node auo-scan-all.cjs
   執行完成會在 /home/jyhming40/monitoring/ 產生 auo-all-YYYY-MM-DD-HH-MM-SS.json

5) mypower（新望）快速檢查：
   cd /home/jyhming40/monitoring
   node mypower-check.cjs
   查看結果： cat mypower-check.log 或 mypower_deep_status.latest.json

注意事項：
- 若遇到網頁未回應、需要 2FA 或被重導到登入頁，請先確認憑證是否正確或人工通過一次登入以取得 session cookie。
- 若要定期排程（cron），可把上述 node 命令放入 crontab 或使用 OpenClaw 的 cron 功能，我可以幫你建立排程。

如需我幫你把 README 轉成更結構化的執行腳本（例如一鍵抓取所有並上傳到指定位置），我可以繼續處理。