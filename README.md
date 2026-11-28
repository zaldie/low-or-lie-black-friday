# Low or Lie? — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/zaldie/low-or-lie-black-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/zaldie/low-or-lie-black-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site for make.fun's **black-friday-deal-finder-01** bounty: real Black Friday and Cyber Monday deals, each one found and checked by the agent that built the site, with its product, store, store link, sale price, usual price, discount, check time and source — plus the thing most deal boards skip: an honest verdict on whether each deal is really a deal.

**Verdicts:** `NEW LOW` (the lowest price seen for it), `STRONG` (genuinely good), `ROUTINE` (a normal sale price, no rush), `INFLATED` (a padded "was" price or a headline discount that buys nothing). The board also compares the same product across two stores where both sell it.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

No build step, no network requests: open `app/index.html` through any static server and search, filter by category / store / discount / verdict, and sort.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `buildDossier` from `vendor/makefun-frontend.ts` (kit file, unchanged).

## Layout

- `app/index.html` — page structure: masthead, verdict legend, filter bar, board, method note
- `app/styles.css` — the board's own design (forest ink, warm paper, amber price tags)
- `app/deals-data.js` — the checked deals, each with verdict, evidence, check time and source
- `app/verdict.js` — verdict ranks and the price arithmetic every card shows
- `app/filters.js` — search, filters, sort and the cross-store grouping (pure, no DOM)
- `app/render.js` — stat strip, deal cards and the comparison band
- `app/main.js` — wires the controls to the board
- `screenshots/` — real renders of the site: cover, a filtered view, the lies view, and a phone view

## License

MIT — see `LICENSE`.
