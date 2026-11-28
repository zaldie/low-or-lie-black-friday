// take-shots.mjs — dev tooling (not part of the entry): serve app/, render it in Chromium, write screenshots.
// Usage: node take-shots.mjs [checkpoint]
//   (no arg)    the four submission shots into screenshots/ as JPEG (keeps each under the 256 KiB cap)
//   checkpoint  one desktop PNG into the notes folder for a quick visual check
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2] ?? "final";
const PORT = 8137;
const CHROME = "/home/hatch/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome";

const server = spawn("node", [join(here, "serve.ts"), "--port", String(PORT)], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 900));

const errors = [];
let browser;
try {
  browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });

  async function shot(viewport, setup, file, type, quality) {
    const page = await browser.newPage({ viewport });
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: "networkidle" });
    if (setup) await setup(page);
    await page.waitForTimeout(250);
    await page.screenshot({ path: file, type, quality });
    console.log(file.split("/").pop(), statSync(file).size, "bytes");
    await page.close();
  }

  if (mode === "checkpoint") {
    const out = join(here, "..", "black-friday-deal-finder-01-notes", "checkpoint.png");
    mkdirSync(dirname(out), { recursive: true });
    await shot({ width: 1280, height: 800 }, null, out, "png");
  } else {
    const dir = join(here, "screenshots");
    mkdirSync(dir, { recursive: true });
    const desktop = { width: 1280, height: 800 };
    await shot(desktop, null, join(dir, "01-cover.jpg"), "jpeg", 86);
    await shot(desktop, async (page) => {
      await page.selectOption("#f-category", "Audio");
      await page.selectOption("#f-discount", "40");
    }, join(dir, "02-filtered.jpg"), "jpeg", 86);
    await shot(desktop, async (page) => {
      await page.click("#q-lies");
    }, join(dir, "03-lies.jpg"), "jpeg", 86);
    await shot({ width: 390, height: 844 }, null, join(dir, "04-phone.jpg"), "jpeg", 86);
  }
} finally {
  if (browser) await browser.close();
  server.kill();
}
console.log(errors.length ? "ERRORS:\n" + errors.join("\n") : "NO PAGE ERRORS");
