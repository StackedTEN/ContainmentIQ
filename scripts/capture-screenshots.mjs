// Capture real screenshots of Containment Command Lab.
//
// Usage (locally, where the Playwright browser CDN is reachable):
//   npm run build && npm run start &        # serve on http://localhost:3000
//   npx playwright install chromium         # one-time browser download
//   npm run screenshots                     # writes public/screenshots/*.png
//
// The script drives the app the way a reviewer would — including running the
// agentic analysis so the Commander and Agents screens show populated state —
// then writes PNGs that can replace (or sit alongside) the shipped SVGs.

// Lazy-load Playwright so a missing optional dependency yields a friendly hint
// rather than a raw module-resolution stack trace.
let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error(
    "\nThis optional script needs Playwright (not a runtime dependency).\n" +
      "Install it once, then re-run:\n\n" +
      "  npm i -D playwright\n" +
      "  npx playwright install chromium\n" +
      "  npm run build && npm run start &   # serve on http://localhost:3000\n" +
      "  npm run screenshots\n",
  );
  process.exit(1);
}

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = "public/screenshots";
const VIEWPORT = { width: 1600, height: 1000 };

/** Each shot: route, output file, and an optional setup step. */
const shots = [
  { name: "landing", path: "/" },
  {
    name: "commander",
    path: "/commander",
    setup: async (page) => clickByText(page, "Run Agentic Analysis"),
  },
  {
    name: "agents",
    path: "/agents",
    setup: async (page) => clickByText(page, "Run Agentic Analysis"),
  },
  { name: "blast-radius", path: "/blast-radius", wait: 1200 },
  { name: "containment", path: "/containment" },
  { name: "approvals", path: "/approvals" },
  { name: "ledger", path: "/ledger" },
];

async function clickByText(page, text) {
  const btn = page.getByRole("button", { name: new RegExp(text, "i") });
  if (await btn.count()) {
    await btn.first().click();
    await page.waitForTimeout(700);
  }
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: VIEWPORT, colorScheme: "dark" });

  for (const shot of shots) {
    const url = `${BASE}${shot.path}`;
    process.stdout.write(`→ ${url} … `);
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(shot.wait ?? 500);
    if (shot.setup) await shot.setup(page);
    await page.screenshot({ path: `${OUT}/${shot.name}.png` });
    console.log(`saved ${OUT}/${shot.name}.png`);
  }

  await browser.close();
  console.log("\nDone. Real PNGs written to public/screenshots/.");
  console.log("Update the image links in README.md from .svg to .png if you want to use them.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
