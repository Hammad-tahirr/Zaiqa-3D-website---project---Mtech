/* ==========================================================================
   ZAIQA 3D — Shared dish card renderer (Home "Popular Dishes" + full Menu)
   ========================================================================== */

let __cardCanvasSeq = 0;

function dishCardHTML(dish) {
  const canvasId = "dishCanvas_" + dish.id + "_" + __cardCanvasSeq++;
  const vegBadge = dish.veg
    ? '<span class="dish-card__badge dish-card__badge--veg">Veg</span>'
    : '<span class="dish-card__badge dish-card__badge--nonveg">Non-Veg</span>';
  return `
    <article class="dish-card" data-dish-id="${dish.id}" data-reveal>
      <a class="dish-card__stage" href="dish-detail.html?id=${dish.id}" aria-label="View ${dish.name}">
        ${vegBadge}
        <canvas id="${canvasId}" data-shape="${dish.shape}" data-base="${dish.baseColor}" data-sauce="${dish.sauceColor}" data-photo="${dishPhotoPath(dish)}"></canvas>
      </a>
      <div class="dish-card__body">
        <div class="dish-card__top">
          <h3><a href="dish-detail.html?id=${dish.id}">${dish.name}</a></h3>
          <span class="dish-card__price">${formatPKR(dish.price)}</span>
        </div>
        <p class="dish-card__desc">${dish.short}</p>
        <div class="dish-card__meta">
          <span>★ ${dish.rating}</span>
          <span>⏱ ${dish.prepTime}</span>
        </div>
        <div class="dish-card__actions">
          <a class="btn btn--outline btn--sm" href="dish-detail.html?id=${dish.id}">Customize</a>
          <button class="btn btn--primary btn--sm js-quick-add" data-dish-id="${dish.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `;
}

function mountDishCards(container, dishes) {
  if (!container) return;

  // Tear down any 3D scenes + observers left over from a previous render of
  // this container (e.g. a menu search/filter change) so we never accumulate
  // unlimited WebGL contexts and animation loops in the background.
  if (container.__zaiqaIO) {
    container.__zaiqaIO.disconnect();
    container.__zaiqaIO = null;
  }
  if (container.__zaiqaHandles) {
    container.__zaiqaHandles.forEach((h) => h && h.dispose && h.dispose());
  }
  container.__zaiqaHandles = [];

  container.innerHTML = dishes.map(dishCardHTML).join("");

  const canvases = Array.from(container.querySelectorAll("canvas[data-shape]"));
  const mounted = new Map(); // canvas element -> handle

  function mountCanvas(canvas) {
    if (mounted.has(canvas)) return;
    const handle = ZaiqaDish.create({
      canvas,
      shape: canvas.dataset.shape,
      baseColor: canvas.dataset.base,
      sauceColor: canvas.dataset.sauce,
      photoPath: canvas.dataset.photo,
      mini: true,
      interactive: false,
      autoRotateSpeed: 0.3,
    });
    mounted.set(canvas, handle);
    container.__zaiqaHandles.push(handle);
  }

  function unmountCanvas(canvas) {
    const handle = mounted.get(canvas);
    if (!handle) return;
    handle.dispose();
    mounted.delete(canvas);
    const idx = container.__zaiqaHandles.indexOf(handle);
    if (idx > -1) container.__zaiqaHandles.splice(idx, 1);
  }

  // Only keep a live 3D scene for cards that are near/inside the viewport.
  // Cards scrolled far away get disposed and are re-created if scrolled back
  // into view — this keeps the number of simultaneous WebGL contexts small
  // no matter how many dishes are in the grid.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) mountCanvas(entry.target);
          else unmountCanvas(entry.target);
        });
      },
      { rootMargin: "150px 0px", threshold: 0.01 }
    );
    canvases.forEach((c) => io.observe(c));
    container.__zaiqaIO = io;
  } else {
    canvases.forEach(mountCanvas);
  }

  container.querySelectorAll(".js-quick-add").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const dish = getDishById(btn.dataset.dishId);
      if (!dish) return;
      addToCart({
        dishId: dish.id,
        name: dish.name,
        unitPrice: dish.price,
        qty: 1,
        spice: dish.spice >= 0 ? dish.spice : -1,
        addons: [],
      });
      showToast(dish.name + " added to cart");
    });
  });

  initScrollReveal();
}
