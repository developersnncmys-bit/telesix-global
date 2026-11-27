import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto("http://localhost:3002", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 3500));
await page.screenshot({ path: "d:/Telesix-global/_screens/hero_hd.png", clip: { x: 0, y: 0, width: 1440, height: 900 } });
await browser.close();
