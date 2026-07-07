/* ==========================================================================
   ZAIQA 3D — Menu page logic (filters, search, combo builder)
   ========================================================================== */

let currentCategory = "all";
let currentSearch = "";

function renderChips() {
  const wrap = document.getElementById("categoryChips");
  wrap.innerHTML = CATEGORIES.map(
    (c) =>
      `<button class="chip${c.key === currentCategory ? " is-active" : ""}" data-cat="${c.key}">${c.label}</button>`
  ).join("");
  wrap.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      currentCategory = chip.dataset.cat;
      renderChips();
      renderGrid();
    });
  });
}

function renderGrid() {
  let list = getDishesByCategory(currentCategory);
  if (currentSearch.trim()) {
    const q = currentSearch.trim().toLowerCase();
    list = list.filter(
      (d) => d.name.toLowerCase().includes(q) || d.short.toLowerCase().includes(q)
    );
  }
  const grid = document.getElementById("menuGrid");
  const empty = document.getElementById("emptyState");
  if (!list.length) {
    grid.innerHTML = "";
    empty.style.display = "block";
    return;
  }
  empty.style.display = "none";
  mountDishCards(grid, list);
}

/* ---------------- combo builder ---------------- */
const COMBO_DISCOUNT = 0.15;

function populateComboSelects() {
  const mainCats = ["main", "veg", "bbq", "rice", "fastfood"];
  const mainOptions = DISHES.filter((d) => mainCats.includes(d.category));
  const sideOptions = DISHES.filter((d) => d.category === "sides");
  const drinkOptions = DISHES.filter((d) => d.category === "drinks");

  const fill = (selectEl, options) => {
    selectEl.innerHTML = options
      .map((d) => `<option value="${d.id}">${d.name} — ${formatPKR(d.price)}</option>`)
      .join("");
  };
  fill(document.getElementById("comboMain"), mainOptions);
  fill(document.getElementById("comboSide"), sideOptions);
  fill(document.getElementById("comboDrink"), drinkOptions);
}

function recomputeCombo() {
  const mainId = document.getElementById("comboMain").value;
  const sideId = document.getElementById("comboSide").value;
  const drinkId = document.getElementById("comboDrink").value;
  const main = getDishById(mainId);
  const side = getDishById(sideId);
  const drink = getDishById(drinkId);
  if (!main || !side || !drink) return;
  const original = main.price + side.price + drink.price;
  const final = Math.round(original * (1 - COMBO_DISCOUNT));
  document.getElementById("comboOriginal").textContent = formatPKR(original);
  document.getElementById("comboFinal").textContent = formatPKR(final);
}

function initComboBuilder() {
  populateComboSelects();
  recomputeCombo();
  ["comboMain", "comboSide", "comboDrink"].forEach((id) =>
    document.getElementById(id).addEventListener("change", recomputeCombo)
  );
  document.getElementById("addComboBtn").addEventListener("click", () => {
    const main = getDishById(document.getElementById("comboMain").value);
    const side = getDishById(document.getElementById("comboSide").value);
    const drink = getDishById(document.getElementById("comboDrink").value);
    const original = main.price + side.price + drink.price;
    const final = Math.round(original * (1 - COMBO_DISCOUNT));
    addToCart({
      dishId: null,
      name: `Custom Combo: ${main.name} + ${side.name} + ${drink.name}`,
      unitPrice: final,
      qty: 1,
      spice: -1,
      addons: [],
      note: "Combo (15% off)",
    });
    showToast("Combo added to cart — 15% saved!");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get("cat");
  if (catParam && CATEGORIES.some((c) => c.key === catParam)) {
    currentCategory = catParam;
  }

  renderChips();
  renderGrid();

  document.getElementById("searchInput").addEventListener("input", (e) => {
    currentSearch = e.target.value;
    renderGrid();
  });

  initComboBuilder();
});
