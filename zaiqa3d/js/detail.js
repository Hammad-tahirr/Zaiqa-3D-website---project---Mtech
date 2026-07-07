/* ==========================================================================
   ZAIQA 3D — Dish Detail page logic
   ========================================================================== */

const SPICE_LABELS = ["None", "Mild", "Medium", "Spicy", "Hot", "Extra Hot"];

function spiceEmoji(level) {
  return level === 0 ? "🍃" : "🌶️".repeat(level);
}

let qty = 1;
let checkedAddons = {}; // key -> {label, price}
let dishHandle = null;
let currentDish = null;

function recomputeTotal() {
  const addonSum = Object.values(checkedAddons).reduce((s, a) => s + a.price, 0);
  const total = (currentDish.price + addonSum) * qty;
  document.getElementById("liveTotal").textContent = formatPKR(total);
}

function renderAddons(dish) {
  const list = document.getElementById("addonList");
  const block = document.getElementById("addonBlock");
  if (!dish.addons.length) {
    block.style.display = "none";
    return;
  }
  block.style.display = "block";
  list.innerHTML = dish.addons
    .map(
      (a, i) => `
      <div class="addon-row">
        <label for="addon_${i}">
          <span class="toggle">
            <input type="checkbox" id="addon_${i}" data-key="${a.key}" data-label="${a.label}" data-price="${a.price}" />
            <span class="track"></span>
          </span>
          ${a.label}
        </label>
        <span class="price-tag">${a.price > 0 ? "+" + formatPKR(a.price) : "Free"}</span>
      </div>`
    )
    .join("");

  list.querySelectorAll("input[type=checkbox]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const key = cb.dataset.key;
      if (cb.checked) {
        checkedAddons[key] = { label: cb.dataset.label, price: Number(cb.dataset.price) };
      } else {
        delete checkedAddons[key];
      }
      if (dishHandle) dishHandle.setAddon(key, cb.checked);
      recomputeTotal();
    });
  });
}

function initSpice(dish) {
  const block = document.getElementById("spiceBlock");
  if (dish.spice < 0) {
    block.style.display = "none";
    return;
  }
  block.style.display = "block";
  const slider = document.getElementById("spiceSlider");
  slider.value = dish.spice;
  const updateLabel = () => {
    const level = Number(slider.value);
    document.getElementById("spiceLabel").innerHTML =
      `<span class="spice-emoji">${spiceEmoji(level)}</span>${SPICE_LABELS[level]}`;
  };
  updateLabel();
  slider.addEventListener("input", () => {
    updateLabel();
    if (dishHandle) dishHandle.setSpice(Number(slider.value));
  });
}

function initQtyStepper() {
  document.getElementById("qtyMinus").addEventListener("click", () => {
    qty = Math.max(1, qty - 1);
    document.getElementById("qtyValue").textContent = qty;
    recomputeTotal();
  });
  document.getElementById("qtyPlus").addEventListener("click", () => {
    qty = Math.min(20, qty + 1);
    document.getElementById("qtyValue").textContent = qty;
    recomputeTotal();
  });
}

function initRelated(dish) {
  let related = DISHES.filter((d) => d.category === dish.category && d.id !== dish.id).slice(0, 4);
  if (related.length < 4) {
    const filler = DISHES.filter((d) => d.id !== dish.id && !related.includes(d)).slice(0, 4 - related.length);
    related = related.concat(filler);
  }
  mountDishCards(document.getElementById("relatedGrid"), related);
}

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const dish = getDishById(id) || DISHES[0];
  currentDish = dish;

  document.getElementById("pageTitle").textContent = dish.name + " — Zaiqa3D";
  document.getElementById("crumbName").textContent = dish.name;
  document.getElementById("dishName").textContent = dish.name;
  document.getElementById("dishStars").textContent = "★ " + dish.rating;
  document.getElementById("dishPrepTime").textContent = dish.prepTime;
  document.getElementById("dishVegTag").textContent = dish.veg ? "Veg" : "Non-Veg";
  document.getElementById("dishLongDesc").textContent = dish.long;
  document.getElementById("basePriceDisplay").textContent = formatPKR(dish.price) + " onwards";
  document.getElementById("coreIngredients").innerHTML = dish.core.map((c) => `<span>${c}</span>`).join("");

  const canvas = document.getElementById("detailCanvas");
  dishHandle = ZaiqaDish.create({
    canvas,
    shape: dish.shape,
    baseColor: dish.baseColor,
    sauceColor: dish.sauceColor,
    photoPath: dishPhotoPath(dish),
    mini: false,
    interactive: true,
    autoRotateSpeed: 0.22,
  });

  initSpice(dish);
  renderAddons(dish);
  initQtyStepper();
  recomputeTotal();
  initRelated(dish);

  document.getElementById("addToCartBtn").addEventListener("click", () => {
    const spiceLevel = dish.spice >= 0 ? Number(document.getElementById("spiceSlider").value) : -1;
    addToCart({
      dishId: dish.id,
      name: dish.name,
      unitPrice: dish.price,
      qty,
      spice: spiceLevel,
      addons: Object.values(checkedAddons),
    });
    showToast(dish.name + " added to cart");
    qty = 1;
    document.getElementById("qtyValue").textContent = qty;
    recomputeTotal();
  });
});
