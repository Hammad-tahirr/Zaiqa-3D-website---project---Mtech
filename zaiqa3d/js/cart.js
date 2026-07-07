/* ==========================================================================
   ZAIQA 3D — Cart, formatting & shared UI behaviour
   Cart is persisted to localStorage so it survives navigation between pages.
   ========================================================================== */

const CART_KEY = "zaiqa3d_cart_v1";

/* ---------- formatting ---------- */
function formatPKR(amount) {
  return "Rs. " + Math.round(amount).toLocaleString("en-PK");
}

/* ---------- cart storage ---------- */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

/**
 * item shape:
 * {
 *   lineId: string (unique per cart line),
 *   dishId: number | null (null for custom combos),
 *   name: string,
 *   unitPrice: number,
 *   qty: number,
 *   spice: number (-1 if n/a),
 *   addons: [{label, price}],
 *   note: string (optional, e.g. "Custom Combo")
 * }
 */
function addToCart(item) {
  const cart = getCart();
  item.lineId = "l" + Date.now() + Math.floor(Math.random() * 1000);
  cart.push(item);
  saveCart(cart);
}

function removeFromCart(lineId) {
  const cart = getCart().filter((i) => i.lineId !== lineId);
  saveCart(cart);
}

function updateCartQty(lineId, qty) {
  const cart = getCart();
  const line = cart.find((i) => i.lineId === lineId);
  if (line) {
    line.qty = Math.max(1, qty);
    saveCart(cart);
  }
}

function clearCart() {
  saveCart([]);
}

function lineTotal(item) {
  const addonsTotal = (item.addons || []).reduce((s, a) => s + a.price, 0);
  return (item.unitPrice + addonsTotal) * item.qty;
}

function getCartCount() {
  return getCart().reduce((s, i) => s + i.qty, 0);
}

function getCartSubtotal() {
  return getCart().reduce((s, i) => s + lineTotal(i), 0);
}

const DELIVERY_FEE = 150;
const FREE_DELIVERY_THRESHOLD = 2000;

function getDeliveryFee() {
  const sub = getCartSubtotal();
  if (sub === 0) return 0;
  return sub >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}

function getCartGrandTotal() {
  return getCartSubtotal() + getDeliveryFee();
}

/* ---------- cart badge (all pages) ---------- */
function updateCartBadge() {
  document.querySelectorAll(".cart-badge").forEach((el) => {
    const count = getCartCount();
    el.textContent = count;
    el.classList.toggle("cart-badge--hidden", count === 0);
  });
}

/* ---------- toast ---------- */
let toastTimer = null;
function showToast(message) {
  let host = document.getElementById("toastHost");
  if (!host) {
    host = document.createElement("div");
    host.id = "toastHost";
    host.className = "toast-host";
    document.body.appendChild(host);
  }
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  host.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("toast--visible"));
  setTimeout(() => {
    toast.classList.remove("toast--visible");
    setTimeout(() => toast.remove(), 300);
  }, 2400);
}

/* ---------- mobile nav ---------- */
function initNav() {
  const btn = document.getElementById("hamburgerBtn");
  const nav = document.getElementById("mainNav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      nav.classList.toggle("main-nav--open");
      btn.classList.toggle("hamburger--open");
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("main-nav--open");
        btn.classList.remove("hamburger--open");
      })
    );
  }
  updateCartBadge();
}

document.addEventListener("DOMContentLoaded", initNav);

/* ---------- scroll reveal (shared, lightweight) ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((el) => io.observe(el));
}
document.addEventListener("DOMContentLoaded", initScrollReveal);
