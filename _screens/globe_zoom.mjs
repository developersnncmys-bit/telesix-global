import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 });
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
// Globe lives roughly in right-center of hero
await page.screenshot({ path: "d:/Telesix-global/_screens/globe_zoom.png", clip: { x: 760, y: 150, width: 820, height: 820 } });
await browser.close();
