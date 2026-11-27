import puppeteer from "puppeteer";

const url = process.argv[2] || "http://localhost:3002";
const out = "d:/Telesix-global/_screens";

const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));

const total = await page.evaluate(() => document.body.scrollHeight);
console.log("total height:", total);

// Sample every 400px to capture scrub animation progress
const samples = [];
for (let y = 0; y <= total - 800; y += 500) {
  samples.push(y);
}

for (let i = 0; i < samples.length; i++) {
  const y = samples[i];
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
  await new Promise((r) => setTimeout(r, 650));
  const name = `s${String(i).padStart(2, "0")}_y${y}.png`;
  await page.screenshot({ path: `${out}/${name}`, fullPage: false });
}

await browser.close();
console.log("captured", samples.length, "frames");
