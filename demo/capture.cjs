// Save a rendered Homepage as static files: node capture.cjs <url> <outdir>
// Keeps the hydrated DOM, drops Next.js scripts, copies same-origin CSS/fonts/images,
// and re-adds the theme's custom.js (plus demo.js) so the wallpaper, boot splash and tray run.
const { chromium } = require("playwright-core");
const fs = require("fs");
const path = require("path");

const [url, out] = process.argv.slice(2);
const origin = new URL(url).origin;
const exe = process.env.CHROMIUM || "/usr/bin/chromium-browser";

(async () => {
  const browser = await chromium.launch({ executablePath: exe });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const files = new Map(); // served path -> body
  page.on("response", async (r) => {
    const u = new URL(r.url());
    if (u.origin !== origin || !r.ok()) return;
    const t = r.request().resourceType();
    if (["stylesheet", "font", "image"].includes(t)) {
      try { files.set(u.pathname, await r.body()); } catch {}
    }
  });
  await page.addInitScript(() => localStorage.setItem("navi-boot", String(Date.now()))); // skip splash
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelectorAll("#navi-tray button").length > 0 &&
    [...document.querySelectorAll(".service-block-value")].some((e) => /\d/.test(e.textContent)), null, { timeout: 60000 });
  await page.waitForTimeout(4000); // status dots + resource widget settle

  const html = await page.evaluate(() => {
    const d = document.documentElement.cloneNode(true);
    d.querySelectorAll("script, link[rel=preload][as=script], link[rel=manifest], #navi-wall, #navi-noise, #navi-boot, #navi-tray, #navi-flyout, #navi-app, next-route-announcer, nextjs-portal")
      .forEach((e) => e.remove());
    return "<!DOCTYPE html>\n" + d.outerHTML;
  });
  await browser.close();

  const local = (p) => {
    if (p === "/api/config/custom.css") return "custom.css";
    return p.replace(/^\//, "").replace(/^_next\//, "assets/");
  };
  fs.mkdirSync(out, { recursive: true });
  for (const [p, body] of files) {
    const dest = path.join(out, local(p));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    let b = body;
    if (p.endsWith(".css")) {
      const depth = local(p).split("/").length - 1;
      const up = depth ? "../".repeat(depth) : "";
      b = Buffer.from(String(body).replace(/url\((["']?)\/(?!\/)([^)"']+)\1\)/g, (m, q, rest) => `url(${q}${up}${local("/" + rest)}${q})`));
    }
    fs.writeFileSync(dest, b);
  }
  let page_ = html.replace(/(href|src|srcset)="\/(?!\/)([^"]*)"/g, (m, a, rest) => {
    const [p, qs] = rest.split("?");
    return `${a}="${local("/" + p)}"`;
  }).replace(/url\(&quot;\/(?!\/)([^&]*)&quot;\)/g, (m, rest) => `url(&quot;${local("/" + rest)}&quot;)`);
  page_ = page_.replace("</body>", '<script src="demo.js"></script><script src="custom.js"></script></body>');
  fs.writeFileSync(path.join(out, "index.html"), page_);
  fs.copyFileSync(path.join(__dirname, "..", "config", "custom.js"), path.join(out, "custom.js"));
  fs.copyFileSync(path.join(__dirname, "demo.js"), path.join(out, "demo.js"));
  fs.writeFileSync(path.join(out, ".nojekyll"), "");
  console.log(`saved ${files.size} files + index.html to ${out}`);
})().catch((e) => { console.error(e); process.exit(1); });
