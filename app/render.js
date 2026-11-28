// render.js — turns deals into the board: stat strip, cards, and the cross-store comparison band.
// Everything is built with textContent / DOM calls, so a product name can never break the page.

import { money, percentOff, savingOf, verdictOf } from "./verdict.js";
import { crossStoreGroups } from "./filters.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderStats(root, deals) {
  root.replaceChildren();
  const lows = deals.filter((d) => d.verdict === "newlow").length;
  const lies = deals.filter((d) => d.verdict === "inflated").length;
  const stores = new Set(deals.map((d) => d.store)).size;
  const saved = deals.reduce((sum, d) => sum + savingOf(d), 0);
  const stats = [
    [String(deals.length), "deals checked", ""],
    [String(stores), "stores", ""],
    [String(lows), "true new lows", ""],
    [String(lies), "fake discounts caught", "stat-lie"],
    [money(saved), "saved vs usual prices", ""],
  ];
  for (const [value, label, cls] of stats) {
    const box = el("div", `stat ${cls}`.trim());
    box.append(el("b", "", value), el("span", "", label));
    root.append(box);
  }
}

export function dealCard(deal) {
  const verdict = verdictOf(deal);
  const card = el("article", `card is-${verdict.key}`);

  const top = el("div", "card-top");
  const storeLine = el("div", "store-line");
  storeLine.append(document.createTextNode(`${deal.store} · `));
  storeLine.append(el("span", "cat", deal.category));
  top.append(storeLine, el("span", `badge badge-${verdict.key}`, verdict.label));
  card.append(top);

  card.append(el("h3", "", deal.title));

  const priceRow = el("div", "price-row");
  priceRow.append(
    el("span", "price-now", money(deal.price)),
    el("span", "price-was", money(deal.was)),
    el("span", "pct", `-${percentOff(deal)}%`),
  );
  card.append(priceRow);
  card.append(el("div", "save-line", `You save ${money(savingOf(deal))} on the usual price`));

  card.append(el("p", "evidence", `“${deal.evidence}”`));

  if (deal.altStore) {
    const alt = el("p", "alt-line");
    alt.append(document.createTextNode("Also sold at "));
    alt.append(el("b", "", `${deal.altStore} for ${money(deal.altPrice)}`));
    alt.append(document.createTextNode(deal.altNote ?? ""));
    card.append(alt);
  }

  const foot = el("div", "card-foot");
  const checked = el("div", "checked-line");
  checked.append(document.createTextNode("Checked "));
  checked.append(el("b", "", deal.checkedLabel));
  checked.append(document.createTextNode(` · Source: ${deal.source}`));
  const btn = el("a", "store-btn", `View at ${deal.store} →`);
  btn.href = deal.url;
  btn.target = "_blank";
  btn.rel = "noopener";
  foot.append(checked, btn);
  card.append(foot);
  return card;
}

export function renderGrid(root, deals) {
  root.replaceChildren(...deals.map(dealCard));
}

export function renderCompare(root, deals) {
  root.replaceChildren();
  const groups = crossStoreGroups(deals);
  if (groups.length === 0) return;
  const band = el("div", "compare-band");
  band.append(el("h2", "", "Same product, two stores — which price is real?"));
  band.append(el("p", "", "These products sit on the board at more than one store. The cheaper card is the honest deal; the dearer one shows why a headline discount means nothing on its own."));
  const rows = el("div", "compare-rows");
  for (const group of groups) {
    const [best, ...rest] = group;
    const row = el("div", "compare-row");
    row.append(el("b", "", best.title));
    row.append(el("span", "winner", `${best.store} ${money(best.price)} (-${percentOff(best)}%)`));
    for (const other of rest) {
      row.append(el("span", "", `vs ${other.store} ${money(other.price)} — ${money(other.price - best.price)} more`));
    }
    rows.append(row);
  }
  band.append(rows);
  root.append(band);
}
