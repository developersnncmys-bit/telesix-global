import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto("http://localhost:3002", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
await page.screenshot({ path: "d:/Telesix-global/_screens/hero_big.png", clip: { x: 0, y: 0, width: 1920, height: 1080 } });
await browser.close();
