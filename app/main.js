// main.js — wires the controls to the board. State lives here; filters.js decides, render.js draws.

import { deals } from "./deals-data.js";
import { applyFilters, categoriesOf, emptyFilters, storesOf } from "./filters.js";
import { renderCompare, renderGrid, renderStats, renderTopList } from "./render.js";

const $ = (id) => document.getElementById(id);
const grid = $("grid");
const empty = $("empty");
const showing = $("showing");

let filters = emptyFilters();

function fillSelect(select, values, anyLabel) {
  select.replaceChildren(new Option(anyLabel, "any"));
  for (const value of values) select.append(new Option(value, value));
}

fillSelect($("f-category"), categoriesOf(deals), "All categories");
fillSelect($("f-store"), storesOf(deals), "All stores");
renderStats($("stats-strip"), deals);
$("stamp-count").textContent = `${deals.length} deals checked`;

function redraw() {
  const kept = applyFilters(deals, filters);
  renderGrid(grid, kept);
  renderCompare($("compare-zone"), kept);
  renderTopList($("top-zone"), kept);
  empty.hidden = kept.length > 0;
  showing.textContent = `Showing ${kept.length} of ${deals.length} deals`;
  const note = document.createElement("small");
  note.textContent = filters.verdict === "inflated"
    ? " — every one of these headline discounts failed the check"
    : " — sorted so the honest lows come first";
  showing.append(note);
}

function readControls() {
  filters = {
    search: $("f-search").value.trim(),
    category: $("f-category").value,
    store: $("f-store").value,
    discount: Number($("f-discount").value),
    verdict: $("f-verdict").value,
    sort: $("f-sort").value,
  };
  redraw();
}

for (const id of ["f-search", "f-category", "f-store", "f-discount", "f-verdict", "f-sort"]) {
  $(id).addEventListener("input", readControls);
  $(id).addEventListener("change", readControls);
}

$("q-newlow").addEventListener("click", () => {
  $("f-verdict").value = "newlow";
  readControls();
});
$("q-lies").addEventListener("click", () => {
  $("f-verdict").value = "inflated";
  readControls();
});
$("q-clear").addEventListener("click", () => {
  $("f-search").value = "";
  $("f-category").value = "any";
  $("f-store").value = "any";
  $("f-discount").value = "0";
  $("f-verdict").value = "any";
  $("f-sort").value = "verdict";
  readControls();
});

redraw();
