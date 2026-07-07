/* ==========================================================================
   ZAIQA 3D — Cart page logic
   ========================================================================== */

const CART_SPICE_LABELS = ["None", "Mild", "Medium", "Spicy", "Hot", "Extra Hot"];
const CART_SHAPE_EMOJI = {
  curry: "🍛",
  rice: "🍚",
  grill: "🍢",
  pizza: "🍕",
  pasta: "🍝",
  dessert: "🍮",
  drink: "🥤",
  bread: "🫓",
};

function cartLineIcon(item) {
  if (item.dishId) {
    const dish = getDishById(item.dishId);
    if (dish) return CART_SHAPE_EMOJI[dish.shape] || "🍽️";
  }
  return "🍽️";
}

function cartLineTagsHTML(item) {
  const tags = [];
  if (item.spice !== undefined && item.spice >= 0) {
    tags.push(`🌶️ ${CART_SPICE_LABELS[item.spice]}`);
  }
  (item.addons || []).forEach((a) => tags.push("+ " + a.label));
  if (item.note) tags.push(item.note);
  if (!tags.length) return "";
  return `<div class="tags">${tags.map((t) => `<span>${t}</span>`).join("")}</div>`;
}

function cartLineHTML(item) {
  return `
    <div class="cart-line" data-line-id="${item.lineId}">
      <div class="cart-line__icon">${cartLineIcon(item)}</div>
      <div class="cart-line__info">
        <h4>${item.name}</h4>
        ${cartLineTagsHTML(item)}
      </div>
      <div class="cart-line__right">
        <div class="cart-line__price">${formatPKR(lineTotal(item))}</div>
        <div class="qty-stepper">
          <button class="js-qty-minus" data-line="${item.lineId}" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button class="js-qty-plus" data-line="${item.lineId}" aria-label="Increase quantity">+</button>
        </div>
        <button class="cart-line__remove js-remove" data-line="${item.lineId}">Remove</button>
      </div>
    </div>
  `;
}

function renderSummary() {
  const subtotal = getCartSubtotal();
  const delivery = getDeliveryFee();
  document.getElementById("sumSubtotal").textContent = formatPKR(subtotal);
  document.getElementById("sumDelivery").textContent = delivery === 0 ? "Free" : formatPKR(delivery);
  document.getElementById("sumTotal").textContent = formatPKR(getCartGrandTotal());

  const note = document.getElementById("freeDeliveryNote");
  if (subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD) {
    note.style.display = "flex";
    note.querySelector("span:last-child").textContent =
      `Add ${formatPKR(FREE_DELIVERY_THRESHOLD - subtotal)} more to unlock free delivery on this order.`;
  } else {
    note.style.display = "none";
  }
}

function renderCartPage() {
  const cart = getCart();
  const emptyState = document.getElementById("cartEmptyState");
  const layout = document.getElementById("cartLayout");

  if (!cart.length) {
    emptyState.style.display = "block";
    layout.style.display = "none";
    return;
  }

  emptyState.style.display = "none";
  layout.style.display = "grid";

  const linesHost = document.getElementById("cartLines");
  linesHost.innerHTML = cart.map(cartLineHTML).join("");
  renderSummary();
}

document.addEventListener("DOMContentLoaded", () => {
  renderCartPage();

  // Event delegation so newly-rendered lines are covered without re-binding.
  document.getElementById("cartLines").addEventListener("click", (e) => {
    const minusBtn = e.target.closest(".js-qty-minus");
    const plusBtn = e.target.closest(".js-qty-plus");
    const removeBtn = e.target.closest(".js-remove");

    if (minusBtn) {
      const cart = getCart();
      const item = cart.find((i) => i.lineId === minusBtn.dataset.line);
      if (item) {
        if (item.qty <= 1) {
          removeFromCart(item.lineId);
          showToast(item.name + " removed from cart");
        } else {
          updateCartQty(item.lineId, item.qty - 1);
        }
        renderCartPage();
      }
    } else if (plusBtn) {
      const cart = getCart();
      const item = cart.find((i) => i.lineId === plusBtn.dataset.line);
      if (item) {
        updateCartQty(item.lineId, item.qty + 1);
        renderCartPage();
      }
    } else if (removeBtn) {
      const cart = getCart();
      const item = cart.find((i) => i.lineId === removeBtn.dataset.line);
      removeFromCart(removeBtn.dataset.line);
      if (item) showToast(item.name + " removed from cart");
      renderCartPage();
    }
  });
});
