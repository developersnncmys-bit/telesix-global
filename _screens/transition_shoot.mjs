import puppeteer from "puppeteer";
const browser = await puppeteer.launch({ headless: "new" });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
await page.goto("http://localhost:3002", { waitUntil: "domcontentloaded", timeout: 60000 });
await new Promise(r => setTimeout(r, 3000));

const samples = [
  { name: "h0_hero_top", y: 0 },
  { name: "h1_hero_scrolling", y: 400 },
  { name: "h2_hero_leaving", y: 700 },
  { name: "t0_transition_in", y: 900 },
  { name: "t1_lone_dot", y: 950 },
  { name: "t2_fade_to_scene", y: 1050 },
  { name: "t3_scene_start", y: 1200 },
];

for (const s of samples) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), s.y);
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: `d:/Telesix-global/_screens/${s.name}.png` });
  console.log(s.name, "done");
}
await browser.close();
