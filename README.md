# Sanjay Estates

One page about the two houses Sanjay Estates is building near Bolarum Railway Gate, Secunderabad. As you scroll, a house goes up from drawing to finished front, then the page goes in through the window and walks through its rooms.

Live site: https://baltejgoud.github.io/SanjayWebsite/

## Before it goes to buyers

- **Phone number:** the footer of [`index.html`](index.html) says "Phone number to be added".
- **Sizes and materials:** these come from the first concept for the houses. Check them with the builder.
- **RERA:** if the project has a Telangana RERA number, it belongs in the footer too.
- **Pictures:** they are computer-generated, and the footer says so.

## Run it

Use Node.js 24.

```sh
npm ci
npm run dev
```

`npm run build` checks the code and writes the finished site to `dist/`. Pushing to `main` publishes it to GitHub Pages.

## Where things are

| Place | Holds |
| --- | --- |
| [`index.html`](index.html) | All the words, facts and pictures |
| [`src/styles.css`](src/styles.css) | The look of the page |
| [`src/main.ts`](src/main.ts) | Starts the 3D film, or leaves the page as pictures and words |
| [`src/film/film.ts`](src/film/film.ts) | What happens at each point of the scroll, and the camera |
| [`src/film/house.ts`](src/film/house.ts) | The 3D model of the houses |
| [`tools/renders/`](tools/renders/) | Blender scripts that draw the pictures |

Visitors who ask their device for less motion, or whose browser has no 3D, get the same page as pictures and words.

## Redraw the pictures

With [Blender](https://www.blender.org) 4.5 and [ffmpeg](https://ffmpeg.org):

```sh
blender -b -P tools/renders/render.py -- --out renders
blender -b -P tools/renders/render.py -- --out renders --depth
node scripts/images.mjs renders
```

The second command measures how far away everything in a picture is, which lets the camera move inside it. It also writes `renders/cameras.json`. If a camera changes, copy its numbers into `pictures` in `src/film/film.ts`.

## Fonts

[Anek](https://github.com/EkType/Anek) by Ek Type, under the [SIL Open Font License](src/fonts/LICENSE.txt).
