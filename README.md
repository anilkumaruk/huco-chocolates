# Huco Chocolates — one-page site

A static rebuild of hucochocolates.in in the style of the "restaurant-premium" case study
(rotating table hero, build-your-own, scroll reel, page-turning menu book, mood strip, one-screen order card).

Plain HTML, CSS and JS. No framework, no build step.

```
index.html        page structure
css/style.css     all styles (brand colours are tokens at the top)
js/data.js        ALL content: products, prices, stock, offers, contact, links
js/main.js        interactions
assets/img/       optimised WebP images used by the site (~1.5 MB total)
assets/src/       original downloads from hucochocolates.in (not loaded by the site)
```

## Run locally
```
python3 -m http.server 8765
# open http://localhost:8765
```

## Editing content
Everything lives in `js/data.js`:
- **Price / sale price**: `price` and `mrp` on a product.
- **Out of stock**: `soldOut: true` (the + buttons disable and "Sold out" shows).
- **Hero turntable**: products with `hero: true` (8 works best).
- **WhatsApp number for orders**: `brand.whatsapp`.
- Store links (`url`) point to the existing WooCommerce product pages for online payment.

## Sections
1. Hero: a cocoa turntable of 8 signature bars (drag, arrows, autoplay)
2. Fill your own box: tap + to drop bars into a 3×3 gift box, with a live ticket and total
3. Small batch: banner and combo cards
4. Inside every bar: expanding promise strips (on phones they open as you scroll)
5. Special editions reel: vertical scroll moves the cards sideways, plus the jelly ribbon
6. Offers slider
7. Catalogue book: pages turn as you scroll (a swipeable page carousel on phones)
8. Founder story
9. Every moment has a bar: occasion cards on an endless strip
10. Order card: sends the box and delivery details as a WhatsApp message
