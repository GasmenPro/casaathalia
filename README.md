# Casa Athalia: landing page

A single-page showcase site for Casa Athalia, a beachfront villa on the Ilocos Sur coast.
It uses plain HTML, CSS and vanilla JavaScript, with no build step, no backend and no forms.
The only external library is [Pannellum](https://pannellum.org/) for 360° panoramas, and it loads only when a panorama exists.

```
casa-athalia/
├── index.html
├── css/styles.css
├── js/data.js        ← all editable content (rooms, scenes, gallery, contact, socials)
├── js/main.js        ← all behaviour
└── assets/
    ├── img/          ← photos (.webp, with .jpg fallbacks)
    ├── pano/         ← 360° panoramas (optional)
    └── icons/        ← favicon
```

## Run it locally

You need a static server for the 360° viewer. Everything else also works if you just open `index.html`.

- **Laragon:** open `http://localhost/casa-athalia/`
- **Python:** run `python -m http.server 8000` inside the folder, then open http://localhost:8000

## 1. Photos

Each photo lives in `assets/img/` as `<name>.webp`, with an optional `<name>.jpg` fallback.
The page tries `.webp` first, then `.jpg`. If neither exists, it shows a beige placeholder with the file name, so the layout never breaks.

**Exporting from Figma:** select a `Photo / <name>` layer, add an export at **2x**, export it, then convert it to WebP at quality 80 (for example with [Squoosh](https://squoosh.app)). Save it as `assets/img/<name>.webp`.

| File name | Used in |
|---|---|
| `front-day` | Hero (Day), Walkthrough "Entrance" |
| `front-sunset` | Hero (Sunset), Gallery, Open Graph image |
| `front-night` | Hero (Night), Gallery |
| `logo-mark` | Nav logo (`.webp` and `.png`) |
| `room-1-02`, `room-1-03`, `room-1-05`, `room-1-08`, `room-1-10` | Spaces, Villa arches, Gallery |
| `room-2-01`, `room-2-03` | Spaces, Gallery |
| `room-3-02`, `room-3-03` | Spaces, Gallery |
| `cr-01`, `cr-02` | Spaces, Gallery |
| `pool-01`, `pool-02`, `pool-03` | Floor plan, Spaces, Villa arches, Gallery |
| `outdoor-kitchen-02`, `-03`, `-04` | Spaces, Gallery |
| `golden` | "By afternoon" full-bleed section |

> **Note:** `golden` is currently a **stand-in**: the outdoor-kitchen photo with a warm colour grade.
> Export the real `Photo / golden` layer from Figma and overwrite `assets/img/golden.webp` and `golden.jpg`.

To swap any photo, overwrite the file and keep the same name.

## 2. 360° panoramas

The walkthrough shows a flat photo you can drag to pan. To upgrade a scene to a real 360° view:

1. Shoot or export an **equirectangular 2:1 JPG**, for example 6000×3000. Use about 4096×2048 or larger, and keep it under about 8 MB.
2. Name it after the scene id and put it in `assets/pano/`, for example `assets/pano/entrance.jpg`.
3. Add the id to `panoramas` at the top of `js/data.js`:
   ```js
   panoramas: ["entrance", "pool"],
   ```

Scene ids: `entrance`, `room1-living`, `room1-aframe`, `room1-sea`, `room2`, `room3`, `cr`, `pool`, `kitchen`, `kitchen-dining`.

**Hotspots:** each scene in `data.js` has a `hotspots` list:

```js
{ target: "pool", label: "Private pool", x: 75, y: 42, pitch: 2, yaw: 45 }
```

- `pitch` / `yaw` place the dot in the 360° view, in degrees. Pitch runs from −90 (down) to +90 (up), and yaw from −180 to 180 (0 is the centre of the image).
  To find good values, temporarily add `hotSpotDebug: true` to the scene config in `initPannellum()` in `main.js`. Clicking the panorama then logs the pitch and yaw to the browser console.
- `x` / `y` place the dot on the flat fallback photo, as a percentage of the photo's width and height.

Panoramas need an `http(s)://` server. They are skipped when you open the file directly (`file://`).

## 3. Editing text

Everything is in `js/data.js`:

- **Floor-plan rooms** (`rooms`): `name`, `eyebrow`, `desc`, `photo` and the walkthrough `scene`. Descriptions marked `// TODO: client copy` are placeholders.
- **Contact** (`contact.lines`): replace `"Email and phone coming soon"` with lines such as `"hello@example.com"` or `"+63 900 000 0000"`. Email addresses and phone numbers become links automatically.
- **Social links** (`social`): replace each `href: "#"` with the real URL.
- **Spaces cards** (`spaces`) and **gallery** (`gallery`, listed in column order).

Headlines and section copy (the hero line, villa paragraph and afternoon quote) are in `index.html`.

## 4. Deploy

**Hostinger:** open File Manager (or use FTP) and upload the **contents** of `casa-athalia/` into `public_html`, or into a subdomain's folder.
`index.html` must sit at the top level of that folder.

**Netlify:** go to app.netlify.com, open *Add new site*, choose *Deploy manually*, and drag the `casa-athalia` folder in.

No build command or configuration is needed.

## Notes

- **Day / Sunset / Night themes:** the hero switch restyles the whole page, not just the hero photo.
  - The theme defaults to the visitor's local time and remembers their choice.
  - Each theme's colours are in `css/styles.css`: Day is `:root`, then `html[data-mode="sunset"]` and `html[data-mode="night"]`.
  - Photos can follow the mode too: add `modePhotos: { sunset: "...", night: "..." }` to a scene or room in `data.js`. The Entrance already does this.
- **Signature animations:**
  - **Hero opening:** the headline rises line by line and the photo settles in with a slow zoom.
  - **Theme change:** picking Day, Sunset or Night spreads the new theme across the page in a circle from the button. This uses the View Transitions API; browsers without it get a cross-fade.
  - **Walkthrough:** tapping a hotspot pushes the view toward that dot, so it feels like walking forward. The mini-map dot glides between rooms.
  - **Gallery:** the lightbox photo grows out of its thumbnail and shrinks back into it on close. Next and previous slide in.
- All motion respects `prefers-reduced-motion`: visitors who ask their device for less motion get instant changes instead.
- The colour tokens are at the top of `css/styles.css` (`:root`).
