# The Bolarum Two

An interactive, frontend-only architectural concept for Sanjay Estates in Bolarum, Hyderabad. The site goes from a street-level view through four stages of construction into an orbitable architectural model. Plans, connectivity, materials and a private visit preview follow.

## Run locally

Use Node.js 22.12+ or 24 with npm. From the project directory run

```sh
npm ci
npm run dev
```

For a production check run `npm run build` followed by `npm run preview`. Serve the generated `dist/` directory over HTTP(S). Assets have relative paths so the build can be hosted in a subdirectory.

## Presentation guide

1. Start at Overview. The waveform toggles synthesized interface tones. Use Golden Hour to switch light presets.
2. Scroll down or use Scroll to discover. Each construction label jumps to a part of the sequence.
3. Choose Residences to enter the explorer. Drag horizontally to orbit, drag vertically with a mouse to tilt, or focus the scene and use the arrow keys. Use the zoom and reset buttons, select a residence and open the + pins. Try the light slider and Explode floors.
4. Under Floor Plans, switch levels and residences. Hover, tap or focus rooms for dimensions. Compare residences opens a side-by-side table.
5. Select landmarks on the connectivity diagram, then browse the material strip with its arrows, a wheel or touch.
6. Open Schedule Visit. Choose a date from tomorrow onwards in Indian Standard Time, a time slot, a residence and sample contact details. The confirmation is a local simulation. Closing the panel clears the form. There is no API, storage, email or reservation.

## Editing

- `src/store.ts` contains the wordmark, scene state, feature descriptions and navigation helpers. Page metadata is in `index.html`.
- `src/scene/architecture.ts` batches local box geometry by floor and material. `landscape.ts` generates seeded trees and shrubs. `materials.ts` generates surface textures. No remote fonts, models, maps or photos are loaded.
- `src/scene/Scene.tsx` manages the camera, procedural sky, shadows, optional bloom, projection of feature pins and demand rendering. The full experience requires WebGL 2. Without it, the site uses local stills of the procedural model and keeps the detail panels accessible. Software renderers use smaller shadow maps and skip post-processing. Frame rate depends on hardware and viewport.
- `src/App.tsx` connects the scroll timeline to the sticky scene. `src/ui/` contains the controls and sections. Theme and responsive rules are in `src/styles.css`.

## Implementation references

- [React](https://github.com/facebook/react), [TypeScript](https://github.com/microsoft/TypeScript), [Vite](https://github.com/vitejs/vite) and [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) for the client application.
- [Three.js](https://github.com/mrdoob/three.js), [React Three Fiber](https://github.com/pmndrs/react-three-fiber), [Drei](https://github.com/pmndrs/drei), [react-postprocessing](https://github.com/pmndrs/react-postprocessing) and [postprocessing](https://github.com/pmndrs/postprocessing) for the model, scene lifecycle, spatial HTML and effects.
- [Zustand](https://github.com/pmndrs/zustand) for UI state, [GSAP](https://github.com/greensock/GSAP) and [Lenis](https://github.com/darkroomengineering/lenis) for scroll choreography, [Motion](https://github.com/motiondivision/motion) for transitions.
- [Radix Primitives](https://github.com/radix-ui/primitives) for dialogs and tabs, [Lucide](https://github.com/lucide-icons/lucide) for icons and [Fontsource](https://github.com/fontsource/fontsource) for self-hosted fonts. [shadcn/ui](https://github.com/shadcn-ui/ui) and [Magic UI](https://github.com/magicuidesign/magicui) informed the sheet, tabs and masked typography patterns. The styling and components here are custom.

## Concept-data notice

The dimensions, room layouts, orientations, material applications, travel distances and travel times are illustrative. The SVG diagram is schematic. No surveys, developer-approved plans or routing data were supplied. Verify these details with the developer before public marketing. The two houses are procedural concept models and the plans are separate illustrative drawings.
