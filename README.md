# Code To Couture — Featured Product Storefront

A responsive, minimal fashion editorial Featured Product section built for the **Code To Couture Web Developer Intern (Shopify)** practical assignment using pure **HTML5, CSS3, and Vanilla JavaScript (ES6+)**.

## Project Overview

This storefront presents **The Linen Form Shirt** (`₹3,490`, *New Season / Premium Essentials*) inside a light-themed luxury fashion editorial layout. It demonstrates semantic markup, CSS custom properties, responsive grid/flex layouts, variant-driven image and stock updates, client-side cart state, accessible status messaging, and a horizontally scrollable recommendation row with zero frameworks or external UI libraries.

## Features

- **Announcement bar & minimal header** with the `CODE TO COUTURE` typographic wordmark, anchor navigation, responsive mobile menu toggle, and live shopping bag counter.
- **Colour switching** across `Ivory`, `Espresso`, and `Sage` with synchronized main image, `alt` text, thumbnail selector, active swatch ring, and colour label.
- **Dynamic inventory & size availability** (`XS`–`XL`) powered by one central JavaScript `PRODUCT` object. Unavailable sizes use native `disabled` attributes and display `SOLD OUT`; switching colours automatically clears a previously selected size if it is out of stock in the new colour.
- **Add to Cart, Fly-to-Cart animation & bag summary popover** with client-side quantity tracking, stock revalidation inside the click handler, a curved Web Animations API thumbnail flight from the active product photo into the header bag icon (with bag bounce, counter pop, temporary `"Added to Cart"` label, and `prefers-reduced-motion` support), live header badge counter, and accessible `aria-live="polite"` feedback (no `alert()` or `console.log()` user prompts).
- **You May Also Like carousel** showing 4 coordinated products with CSS `scroll-snap`, touch-friendly horizontal scrolling on mobile/tablet, and Vanilla JS previous/next navigation controls.
- **Fabric & care details** implemented with native HTML `<details>`/`<summary>` accordions.
- **Accessibility & reduced motion** including a skip link, `:focus-visible` outlines, semantic landmarks, `aria-pressed`/`aria-expanded` states, and `@media (prefers-reduced-motion: reduce)`.

## Tech Stack

- **HTML5** — semantic structure, inline SVG icons, native `<details>` accordions.
- **CSS3** — custom properties, CSS Grid, Flexbox, `aspect-ratio`, scroll-snap, responsive media queries.
- **Vanilla JavaScript (ES6+)** — DOM rendering, state handling, event delegation/listeners, native smooth scrolling.
- **Google Fonts** — `Cormorant Garamond` (display/editorial) and `DM Sans` (UI/body).

No React, Vue, Tailwind, Bootstrap, jQuery, carousel libraries, build tools, or backend services are used.

## Folder Structure

```text
featured-product/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── app.js
└── assets/
    ├── logo/
    ├── products/
    │   ├── linen-ivory.jpg
    │   ├── linen-espresso.jpg
    │   └── linen-sage.jpg
    └── recommendations/
        ├── product-1.jpg
        ├── product-2.jpg
        ├── product-3.jpg
        └── product-4.jpg
```

## How to Run Locally

1. Clone or download this repository.
2. Open the `featured-product/` folder.
3. Either:
   - Double-click `index.html` to open it directly in a modern browser, **or**
   - Serve it locally (recommended for consistent font/asset loading):
     ```bash
     cd featured-product
     npx serve .
     ```
     or use the **Live Server** extension in VS Code.

## How It Works

### Colour Switching
All colour variants (`ivory`, `espresso`, `sage`) live inside a single `PRODUCT.variants` object in `js/app.js`. Clicking either a colour swatch or a thumbnail invokes `selectColour(colourKey)`, which updates `selectedColour`, swaps `#product-image` `src` and `alt`, updates `#selected-colour-name`, resets `selectedSize` if unavailable in the new colour, and re-renders the swatches, thumbnails, sizes, and stock message.

### Stock Availability
Hardcoded demonstration inventory per colour:

| Colour | XS | S | M | L | XL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ivory | 4 | 8 | 0 | 3 | 0 |
| Espresso | 0 | 5 | 6 | 2 | 0 |
| Sage | 2 | 0 | 4 | 0 | 1 |

`renderSizes()` creates each button dynamically from `PRODUCT.sizes` and the active colour's `stock` map. Sizes with `0` stock receive `btn.disabled = true` and a visible `SOLD OUT` note. Low stock (`1`–`3`) displays a subtle terracotta dot indicator; healthy stock (`4+`) displays a muted olive indicator.

### Cart Counter
`cart` is an in-memory array storing `{ name, colour, colourLabel, size, price, quantity }`. Inside `handleAddToCart()`:
1. Validates that a colour and size are selected.
2. Revalidates `variant.stock[selectedSize] > 0` directly against the `PRODUCT` data object rather than trusting the button's `disabled` attribute alone.
3. Increments quantity for existing variants or appends a new item.
4. Updates the header `#cart-count` badge, the bag button's `aria-label`, the bag summary popover, and the `#cart-feedback` `aria-live` status region.

## Responsive Design

Tested breakpoints (see QA notes in final report):
- **Mobile (`375px`, `390px`, `430px`):** Compact header with hamburger menu drawer, single-column layout (product image first), full-width Add to Cart button, horizontally scrollable recommendation track (`scroll-snap`).
- **Tablet (`768px`):** Balanced horizontal desktop nav, two-column featured product layout with sticky details column, 3-up peek recommendation scroll track.
- **Laptop / Desktop (`1024px`, `1280px`, `1440px`):** Spacious two-column editorial split (`0.96fr / 1.04fr`) and 4 balanced recommendation cards aligned to the shared container edges.

## Image Sources & Disclosure

- All 7 garment studio images (`assets/products/*.jpg` and `assets/recommendations/*.jpg`, `864×1152px`, `3:4` aspect ratio) are **AI-generated editorial product imagery** created locally for this demonstration project. No real third-party brand photography or fabricated photographer credits are used.
- No official Code To Couture image logo asset was bundled in the brief, so a clean typographic `CODE TO COUTURE` wordmark is used in `Cormorant Garamond`.
- **AI Assistance Disclosure:** AI-assisted development was used to build and verify this demonstration repository in accordance with the project instructions provided during generation.

## Browser Compatibility

- **Google Chrome (Windows):** Verified via automated headless Chromium testing.
- **Mozilla Firefox:** Not tested in this environment (verify manually before submission).
- **Safari:** Not tested on macOS/iOS in this environment (verify manually before submission).

## Known Limitations

- Inventory counts and product data are hardcoded demonstration values with no backend or database.
- Cart state lives in memory only and resets on page reload (no `localStorage` persistence or checkout/payment flow).
- Product cards inside *You May Also Like* are display cards without dedicated product detail pages.
- On desktop viewports where all 4 recommendation cards fit inside the container width, the carousel previous/next controls remain disabled by design (they activate automatically when the track overflows horizontally on narrower viewports).

## Future Improvements

- Persist cart state in `localStorage` and support quantity adjustment/removal inside the bag popover.
- Add product detail modals or quick-add actions for the *You May Also Like* cards.
- Add multi-angle garment gallery photos per colourway (front, back, fabric macro).
- Connect product/inventory data to a Shopify Storefront API / Liquid section template for production use.

