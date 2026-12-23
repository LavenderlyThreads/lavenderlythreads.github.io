# Lavenderly Threads

Static storefront prototype for [lavenderlythreads.github.io](https://lavenderlythreads.github.io).

GitHub Pages serves this repository from `main` at the site root. Open `index.html` through any static file host. No server runtime is required.

## Local preview

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## What is in the prototype

- Era hanging tags for All Eras, 70s, 80s, 90s, and Y2K / 2000s, with a slow cardstock sway, unhurried rack glide, and decade atmosphere crossfade
- Fresh Off the Rack clothesline of the newest Oklahoma City drops
- Flip-over Polaroid cards with handwritten flat measurements
- Scrapbook Outfit Collage tray, persisted in `localStorage`
- Product modal with a stitched care tag and SVG measurement diagram
- Bag drawer persisted in `localStorage`
- Prototype Google sign-in, guest checkout, wishlist, order history, and a distressed SOLD ink stamp

Checkout is simulated. Auth is structured so Firebase Auth or Supabase Auth can replace the prototype later.
