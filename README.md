# Sanjay Estates

The website of Sanjay Estates, a property agency in north Hyderabad. Visitors can buy, sell, rent, get a valuation or ask for advice, and every home is shown by day and after dark.

Live site: https://baltejgoud.github.io/SanjayWebsite/

## Before you share it

These are placeholders. All but the prices and portrait are in [`src/content/site.ts`](src/content/site.ts), marked `REPLACE`.

| What | Where | Until then |
| --- | --- | --- |
| Phone and email | `phone`, `email` | Shown with a "Placeholder" label and not clickable |
| Telangana RERA agent number | `rera` | The footer says it is still to be added |
| Where forms are sent | `enquiryEndpoint` | Forms check what is typed, then say that nothing was sent |
| Client quotes | `testimonials` | Three samples, labelled as samples |
| Prices of the two Bolarum houses | [`src/content/homes/bolarum.ts`](src/content/homes/bolarum.ts), `price` and `priceConfirmed` | Shown as a guide price to be confirmed |
| Promises such as "We reply within one working day" | `promises`, `steps` and the page text | Check that you are happy to keep them |

Three listings (The Brick House, The Verandah House and The Balcony Flat) are samples that show how the site handles a sale, a house to rent and a flat. They are labelled on the page and hidden from search engines. Set `showSamples: false` to remove them and the sample quotes.

The pictures are computer-generated views, not photographs. Room sizes, distances, travel times, stamp duty and interest rates are indicative: check them before you rely on them.

## Run it

Use Node.js 24.

```sh
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with live reload |
| `npm test` | Checks the loan, rent and yield sums |
| `npm run build` | Type-checks, builds, and writes every page as ready-made HTML in `dist/` |
| `npm run preview` | Serves `dist/` the way the live site will |

## Publish

Pushing to `main` runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml), which tests, builds and publishes to GitHub Pages in a few minutes. In the repository settings, Pages must have its source set to **GitHub Actions**.

To move to your own domain, change `url` in `src/content/site.ts`. Links, search tags and the sitemap follow from that line.

## Add or change a home

1. Copy a listing in [`src/content/homes/`](src/content/homes/) and give it a new `slug`. [`types.ts`](src/content/homes/types.ts) explains each field, and the type check tells you if one is missing.
2. Put the pictures in a folder as PNG files, named as you want to refer to them, and run `npm run images -- <folder>`. It needs [ffmpeg](https://ffmpeg.org) and writes every size the site uses, plus the list in `src/content/images.ts`.
3. Add the listing to [`src/content/homes/index.ts`](src/content/homes/index.ts). Its page, card, filters, search tags and sitemap entry are made for you.

## How the code is laid out

| Folder | Holds |
| --- | --- |
| `src/content/` | All words, homes, services and calculators |
| `src/app/` | The list of pages, page titles and search data |
| `src/pages/` | One file or folder per page |
| `src/components/` | Parts shared between pages |
| `src/lib/` | Sums, formatting, links and form sending |
| `src/scene/` | The interactive 3D model, loaded only when someone opens it |
| `src/styles/` | Design tokens, then one stylesheet per area |
| `scripts/` | Picture conversion and page pre-rendering |
| `tools/renders/` | Blender scripts that draw the pictures |

Pages are ordinary HTML files with real links. React takes over once a page has loaded, so the text and links work without it.

### Redraw the pictures

With [Blender](https://www.blender.org) 4.5:

```sh
blender -b -P tools/renders/render.py -- --out renders
npm run images -- renders
```

Name one or more pictures at the end of the first command to draw only those. The names are in [`tools/renders/shots.py`](tools/renders/shots.py). Add `--scale .25 --samples 12` for a quick look.

## Built with

[React](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [Radix](https://www.radix-ui.com) dialogs and tabs, [Lucide](https://lucide.dev) icons, and [Three.js](https://threejs.org) with [React Three Fiber](https://github.com/pmndrs/react-three-fiber) for the 3D model. The typeface is [Anek Latin](https://github.com/EkType/Anek), with Anek Telugu and Anek Devanagari in the footer. Street maps come from [OpenStreetMap](https://www.openstreetmap.org/copyright).
