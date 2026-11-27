import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1.5 });
await page.goto("http://localhost:3002", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
await page.screenshot({ path: "d:/Telesix-global/_screens/globe_only.png", clip: { x: 800, y: 100, width: 700, height: 700 } });
await browser.close();
