/* ==========================================================================
   ZAIQA 3D — Checkout page logic
   ========================================================================== */

const ORDER_STEPS = [
  { title: "Order Placed", desc: "We've received your order and sent it to the kitchen." },
  { title: "Confirmed by Kitchen", desc: "Your order has been confirmed and queued for cooking." },
  { title: "Preparing Your Food", desc: "Freshly cooked, just the way you customized it." },
  { title: "Out for Delivery", desc: "Your rider has picked up the order and is on the way." },
  { title: "Delivered", desc: "Enjoy your meal! Thanks for ordering with Zaiqa3D." },
];

const CHECK_SVG =
  '<svg viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let stepIndex = 0;

function renderStepper() {
  const html = ORDER_STEPS.map((s, i) => {
    let cls = "order-step";
    if (i < stepIndex) cls += " is-done";
    else if (i === stepIndex) cls += " is-active";
    const dot = i < stepIndex ? CHECK_SVG : "";
    return `<div class="${cls}"><div class="order-step__dot">${dot}</div><div class="order-step__line"></div><div><h4>${s.title}</h4><p>${s.desc}</p></div></div>`;
  }).join("");
  document.getElementById("orderStepper").innerHTML = html;
}

function advanceStepper() {
  renderStepper();
  if (stepIndex < ORDER_STEPS.length - 1) {
    setTimeout(() => {
      stepIndex++;
      advanceStepper();
    }, 2200);
  }
}

function renderCheckoutSummary() {
  const cart = getCart();
  const itemsHost = document.getElementById("checkoutItems");
  itemsHost.innerHTML = cart
    .map(
      (item) =>
        `<div class="summary-row"><span>${item.name} × ${item.qty}</span><span>${formatPKR(lineTotal(item))}</span></div>`
    )
    .join("");
  document.getElementById("coSubtotal").textContent = formatPKR(getCartSubtotal());
  document.getElementById("coDelivery").textContent = getDeliveryFee() === 0 ? "Free" : formatPKR(getDeliveryFee());
  document.getElementById("coTotal").textContent = formatPKR(getCartGrandTotal());
}

function setFieldError(fieldName, hasError) {
  const el = document.querySelector(`.field[data-field="${fieldName}"]`);
  if (el) el.classList.toggle("has-error", hasError);
}

function validateForm() {
  let ok = true;
  const name = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();

  const phoneOk = /^[0-9+\-\s]{7,15}$/.test(phone);

  setFieldError("fullName", name.length < 2);
  if (name.length < 2) ok = false;

  setFieldError("phone", !phoneOk);
  if (!phoneOk) ok = false;

  setFieldError("address", address.length < 5);
  if (address.length < 5) ok = false;

  return ok;
}

document.addEventListener("DOMContentLoaded", () => {
  if (getCartCount() === 0) {
    document.getElementById("checkoutEmptyState").style.display = "block";
    document.getElementById("checkoutFormWrap").style.display = "none";
    return;
  }

  renderCheckoutSummary();

  document.querySelectorAll('#payOptions input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll(".pay-option").forEach((label) => label.classList.remove("is-active"));
      radio.closest(".pay-option").classList.add("is-active");
    });
  });

  document.getElementById("checkoutForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const orderId = "ZQ-" + Math.floor(100000 + Math.random() * 900000);
    document.getElementById("orderIdDisplay").textContent = "Order #" + orderId;

    document.getElementById("checkoutFormWrap").style.display = "none";
    document.getElementById("orderSuccessWrap").style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });

    clearCart();
    stepIndex = 0;
    advanceStepper();
  });
});
