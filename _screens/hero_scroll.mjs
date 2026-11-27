import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://localhost:3000", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 3500));
const vh = 900;
const heroPx = 3.2 * vh; // 320vh
// Progress 0, 0.3, 0.55, 0.75, 0.82, 0.95
const points = [0, 0.3, 0.55, 0.75, 0.82, 0.95].map(p => Math.round(p * (heroPx - vh)));
for (let i = 0; i < points.length; i++) {
  const y = points[i];
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
  await new Promise(r => setTimeout(r, 900));
  const name = `hs_${String(i).padStart(2,"0")}_y${y}.png`;
  await page.screenshot({ path: `d:/Telesix-global/_screens/${name}` });
  console.log(name);
}
await browser.close();
