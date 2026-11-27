import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto("http://localhost:3002", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 3500));
// Hero is now 320vh = 2880px; useful scroll range = 320vh - 100vh = 2080px
const positions = [0, 400, 800, 1200, 1600, 1900, 2100];
for (const y of positions) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
  await new Promise(r => setTimeout(r, 900));
  await page.screenshot({ path: `d:/Telesix-global/_screens/ht_y${y}.png` });
  console.log(y);
}
await browser.close();
