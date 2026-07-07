# Adding Real Dish Photos

By default every dish renders as a stylised, procedurally-built 3D plate (no photos needed — the site looks complete without any of this). If you'd like the **real food photo** rotating on the plate instead, just drop a correctly-named image into this folder. No code editing required — the site checks for a matching file automatically and swaps it in the moment it finds one.

## Why there are no photos included already

I can't legally bundle random photos pulled from the internet into a project you're publishing on GitHub/LinkedIn under your own name — almost all food photography online is copyrighted, and using it without a licence would put you at risk, not me. The fix is simple: use photos you're actually allowed to use.

## Where to get free, real, legally-safe photos

- **Your own photos** — a phone photo of the actual dish is the most authentic option and 100% yours to use.
- **Unsplash** (unsplash.com), **Pexels** (pexels.com), **Pixabay** (pixabay.com) — all offer real food photography free for commercial use, no attribution required. Search the dish name (e.g. "chicken karahi", "chicken biryani", "margherita pizza") and download.

## Exact filenames expected (case-sensitive, .jpg)

Save each photo into this folder (`assets/dishes/`) using these exact names:

| Dish | Expected filename |
|---|---|
| Chicken Karahi | `chicken-karahi.jpg` |
| Beef Seekh Kebab | `beef-seekh-kebab.jpg` |
| Chicken Biryani | `chicken-biryani.jpg` |
| Daal Chawal | `daal-chawal.jpg` |
| Aloo Gobi | `aloo-gobi.jpg` |
| Matar Paneer | `matar-paneer.jpg` |
| Fish Fry | `fish-fry.jpg` |
| Chicken Tikka | `chicken-tikka.jpg` |
| Palak Paneer | `palak-paneer.jpg` |
| Chana Masala | `chana-masala.jpg` |
| Mutton Karahi | `mutton-karahi.jpg` |
| Chicken Tikka Pizza | `chicken-tikka-pizza.jpg` |
| Chicken Alfredo Pasta | `chicken-alfredo-pasta.jpg` |
| Beef Nihari | `beef-nihari.jpg` |
| Chapli Kebab | `chapli-kebab.jpg` |
| Haleem | `haleem.jpg` |
| Butter Naan | `butter-naan.jpg` |
| Raita | `raita.jpg` |
| Gulab Jamun | `gulab-jamun.jpg` |
| Kheer | `kheer.jpg` |
| Mint Lassi | `mint-lassi.jpg` |
| Soft Drink | `soft-drink.jpg` |

You don't need all 22 — add as many or as few as you like. Any dish without a matching file simply keeps showing its procedural 3D model, so the site never breaks.

## Photo tips for the best result

- **Square-ish photos work best** (close to 1:1, e.g. 800×800px) — a top-down or slightly angled shot of the plated dish, since it's mapped onto a round plate.
- Well-lit, in-focus, minimal background clutter reads best against the dark theme.
- Keep file sizes reasonable (under ~400KB each) so the site stays fast — most free-stock downloads are fine as-is, but if a file is huge, a quick resize/compress (e.g. via squoosh.app) helps.
