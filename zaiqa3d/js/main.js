/* ==========================================================================
   ZAIQA 3D — Home page logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Hero signature dish — Chicken Biryani
  const heroDish = getDishById(3);
  const heroCanvas = document.getElementById("heroCanvas");
  if (heroCanvas && heroDish) {
    ZaiqaDish.create({
      canvas: heroCanvas,
      shape: heroDish.shape,
      baseColor: heroDish.baseColor,
      sauceColor: heroDish.sauceColor,
      photoPath: dishPhotoPath(heroDish),
      mini: false,
      interactive: false,
      autoRotateSpeed: 0.28,
    });
  }

  // Popular dishes strip
  const featuredIds = [1, 3, 2, 12, 9, 19];
  const featured = featuredIds.map(getDishById).filter(Boolean);
  mountDishCards(document.getElementById("popularDishGrid"), featured);
});
