# Zaiqa3D — 3D Food Delivery Website 🍽️

A gourmet food delivery website where every dish is a **live, rotating 3D plate** — built with plain HTML, CSS and JavaScript, with all 3D rendering powered by **Three.js**. No 3D model files are used; every dish (curries, biryani, BBQ, pizza, pasta, desserts and drinks) is assembled procedurally out of primitive geometry and coloured from real menu data, so the same engine renders all 22 dishes on the menu.

> Built as a weekend internship project. Real Pakistani + continental dishes, fully responsive, no page-reload cart/checkout flow.

## ✨ Features

- **Live 3D dishes** — every plate on the Home hero, Menu grid and Dish Detail page rotates in real Three.js, not a static image or video.
- **Drag to rotate** — on the Dish Detail page you can grab the plate and spin it yourself.
- **Spice-level slider** — tints the dish's sauce colour live in the 3D scene as you drag from *None* to *Extra Hot*.
- **Ingredient toggle** — customize add-ons per dish; toggling certain toppings (e.g. olives, jalapeños, extra cheese on pizza) shows/hides them live on the 3D model.
- **Combo builder** — pick a Main + Side + Drink and get 15% off, bundled into a single cart line.
- **Cart & Checkout** — persistent cart (localStorage), delivery fee logic with a free-delivery threshold, form validation, and a **live order-tracking stepper** (Order Placed → Confirmed → Preparing → Out for Delivery → Delivered).
- **Fully responsive** — mobile, tablet and desktop layouts, with a mobile hamburger nav.
- **Performance-conscious 3D** — each dish canvas pauses its render loop when scrolled off-screen (`IntersectionObserver`) so a menu grid of 20+ live 3D scenes stays smooth.

## 🗂️ Pages

| Page | File | Description |
|---|---|---|
| Home | `index.html` | Hero with a large rotating signature dish, popular dishes, how-it-works, testimonials |
| Menu | `menu.html` | Full 22-dish menu with category filters, search, and the combo builder |
| Dish Detail | `dish-detail.html?id=<n>` | Large interactive 3D model, spice slider, ingredient toggles, related dishes |
| Cart | `cart.html` | Cart line items, quantity controls, order summary |
| Checkout | `checkout.html` | Delivery form, payment method, live order-tracking stepper |

## 🛠️ Tech Stack

- HTML5, CSS3 (custom properties, Grid/Flexbox, no framework)
- Vanilla JavaScript (ES6+, no build step, no bundler)
- [Three.js](https://threejs.org/) r128 (via CDN) for all 3D rendering
- `localStorage` for cart persistence across pages
- Google Fonts — Fraunces (display) + Manrope (body)

## 📁 Project Structure

```
zaiqa3d/
├── index.html
├── menu.html
├── dish-detail.html
├── cart.html
├── checkout.html
├── css/
│   └── style.css          # design tokens, layout, all components
└── js/
    ├── data.js             # menu data — 22 dishes, categories, add-ons
    ├── cart.js             # cart storage, totals, toasts, mobile nav
    ├── three-dish.js       # procedural 3D dish renderer (the core engine)
    ├── dish-card.js        # shared dish-card component (Home + Menu)
    ├── main.js             # Home page logic
    ├── menu.js             # Menu filters, search, combo builder
    ├── detail.js           # Dish Detail page logic
    └── checkout.js         # Checkout validation + order tracker
```

## ▶️ Running Locally

No build step required — it's a static site.

```bash
# from the project folder
python3 -m http.server 8080
# then open http://localhost:8080
```

Or just open `index.html` directly in a browser (Three.js loads from CDN, so an internet connection is needed).

## 🚀 Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages** on the repo.
3. Under "Build and deployment", set **Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## 🎨 How the 3D dishes work

There are no `.glb`/`.obj` model files anywhere in this project. `js/three-dish.js` exposes `ZaiqaDish.create(options)`, which builds a small Three.js scene per dish at call time: a ceramic plate, then shape-specific geometry (a sauce pool + food chunks for curries, an instanced mesh of grains for rice, skewers for grills, layered discs for pizza, a torus-knot for pasta, a hemisphere bowl for desserts, or a glass + liquid for drinks), lit with a warm spotlight to match the site's "gourmet kitchen" theme, with rising steam particles on hot dishes. The same function powers the small menu-card previews and the large interactive Dish Detail view.

### 📸 Using real dish photos instead

Every dish also supports swapping in a **real photo**, mapped onto the rotating plate in place of the procedural model — see `assets/dishes/README.md` for the exact filenames expected and where to get free, properly-licensed food photos. Drop a matching file in and refresh; no code changes needed. Dishes without a photo simply keep their procedural 3D model, so the site never breaks either way.

## 📄 License

Built for educational/portfolio use.
