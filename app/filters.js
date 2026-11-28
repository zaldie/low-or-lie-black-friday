// filters.js — search, the four filters and the sort, kept separate from rendering so the board's
// behaviour can be read (and checked) on its own. Pure functions over the deals array; no DOM here.

import { percentOff, savingOf, verdictOf, verdictScore } from "./verdict.js";

export const emptyFilters = () => ({
  search: "",
  category: "any",
  store: "any",
  discount: 0,
  verdict: "any",
  sort: "verdict",
});

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

function matchesVerdict(deal, wanted) {
  if (wanted === "any") return true;
  const rank = verdictOf(deal).rank;
  if (wanted === "strong") return rank >= 3;
  return deal.verdict === wanted;
}

function matchesSearch(deal, needle) {
  if (!needle) return true;
  const hay = `${deal.title} ${deal.store} ${deal.category} ${deal.brand ?? ""}`.toLowerCase();
  return needle.toLowerCase().split(/\s+/).every((word) => hay.includes(word));
}

export function applyFilters(deals, filters) {
  const kept = deals.filter((deal) =>
    (filters.category === "any" || deal.category === filters.category) &&
    (filters.store === "any" || deal.store === filters.store) &&
    percentOff(deal) >= filters.discount &&
    matchesVerdict(deal, filters.verdict) &&
    matchesSearch(deal, filters.search),
  );
  const by = {
    verdict: (a, b) => verdictScore(b) - verdictScore(a),
    saving: (a, b) => savingOf(b) - savingOf(a),
    percent: (a, b) => percentOff(b) - percentOff(a),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
  }[filters.sort] ?? ((a, b) => verdictScore(b) - verdictScore(a));
  return kept.sort(by);
}

/** Products sold by more than one store on the board, cheapest first — the cross-store check. */
export function crossStoreGroups(deals) {
  const byKey = new Map();
  for (const deal of deals) {
    const key = (deal.matchKey ?? deal.title).toLowerCase();
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(deal);
  }
  return [...byKey.values()]
    .filter((group) => new Set(group.map((d) => d.store)).size > 1)
    .map((group) => group.sort((a, b) => a.price - b.price));
}
