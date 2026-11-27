import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 });
await page.goto("http://localhost:3002", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 3500));
const positions = [0, 300, 600, 900, 1200, 1500, 1800];
for (const y of positions) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
  await new Promise(r => setTimeout(r, 900));
  await page.screenshot({ path: `d:/Telesix-global/_screens/pin_y${y}.png` });
  console.log("captured", y);
}
await browser.close();
