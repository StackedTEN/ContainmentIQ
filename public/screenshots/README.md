# Screenshots

Images referenced by the project README.

## Shipped: design-accurate SVG placeholders

Generated directly from the app's design tokens so the README looks complete before real captures
exist:

- `landing.svg`, `commander.svg`, `agents.svg`, `blast-radius.svg`, `ledger.svg`

Regenerate with:

```bash
python3 scripts/gen-screenshots.py
```

## Real captures (recommended for the public repo)

Capture true PNGs of the running app with Playwright:

```bash
npm run build && npm run start &     # serve on http://localhost:3000
npx playwright install chromium      # one-time browser download
npm run screenshots                  # drives the app and writes *.png here
```

The capture script (`scripts/capture-screenshots.mjs`) even runs the agentic analysis so the
Commander and Agents screens are populated. After capturing, either swap the `.svg` links in the root
`README.md` for `.png`, or keep both.
