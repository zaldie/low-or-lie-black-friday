// verdict.js — the honest signal on every deal.
// A deal's verdict is set by hand from the evidence its source gave (see deals-data.js), never guessed from the
// discount alone: a 60% cut off a padded "was" price is a lie, and a 25% cut can be a genuine new low.
// This file turns that verdict into a rank the board can sort by, and checks the arithmetic on every card.

export const VERDICTS = {
  newlow: { key: "newlow", label: "NEW LOW", rank: 4 },
  strong: { key: "strong", label: "STRONG", rank: 3 },
  routine: { key: "routine", label: "ROUTINE", rank: 2 },
  inflated: { key: "inflated", label: "INFLATED", rank: 1 },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.routine;
}

/** Percent off, rounded the way a shopper checks it: (was - now) / was. */
export function percentOff(deal) {
  if (!(deal.was > 0) || deal.price >= deal.was) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savingOf(deal) {
  return Math.max(0, Math.round((deal.was - deal.price) * 100) / 100);
}

/**
 * Sort score for "best verdict first": verdict rank dominates, then the evidence-backed saving,
 * so a strong smaller discount never hides above a true new low.
 */
export function verdictScore(deal) {
  return verdictOf(deal).rank * 100000 + percentOff(deal) * 100 + Math.min(999, savingOf(deal));
}

/**
 * Shopper-facing deal score with one decimal, built only from facts already on the card:
 * the discount, the verdict (a padded "was" sinks a deal no matter how big the headline cut),
 * and the dollars a shopper actually keeps, capped so one huge TV cannot swamp the list.
 */
const SCORE_BONUS = { newlow: 15, strong: 7, routine: 0, inflated: -25 };

export function dealScore(deal) {
  const raw = percentOff(deal) + (SCORE_BONUS[deal.verdict] ?? 0) + Math.min(12, savingOf(deal) / 25);
  return Math.round(Math.max(0, raw) * 10) / 10;
}

/** Money as a shopper reads it: whole dollars plain, cents only when they matter. */
export function money(value) {
  const rounded = Math.round(value * 100) / 100;
  return "$" + rounded.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}
