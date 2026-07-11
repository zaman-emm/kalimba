# Kalimba — K.01 System

Kalimba began with a simple idea: take a beautiful local 3D kalimba asset and turn it into an instrument you can explore, rotate, and play in the browser.

The result is an intentionally immersive, full-screen experience. The interface borrows the language of a product system or instrument spec sheet, while the center of the page stays focused on the kalimba itself. It feels part showroom, part music interface, and part small digital experiment.

## The design story

The first step was choosing the 3D asset as the hero. Instead of placing the model inside a traditional card, the page treats the entire viewport as the instrument’s stage. The model floats in the center while the interface wraps around it:

- A bold green wordmark establishes the visual identity in the top-left.
- The right navigation uses numbered sections and arrow rules to create a structured, editorial rhythm.
- Vertical instructions on the left explain the two core interactions: click the tines to play and drag to rotate the system.
- The right side carries the required 3D attribution without interrupting the main composition.
- The bottom specification grid gives the demo a tactile, product-design feel.

The visual direction is deliberately limited: a soft pink background, saturated green typography and model treatment, coral note feedback, and thin rule lines. Keeping the palette small makes the motion and sound feel like the main event.

## Interaction decisions

The model uses the local `public/kalimba.glb` asset rather than a placeholder shape. Only the GLB’s actual metal tine geometry responds to pointer input, so clicking the wooden body or the surrounding background does not invent a note.

The instrument follows a standard 17-note C-major layout from left to right:

```text
D6 · B5 · G5 · E5 · C5 · A4 · F4 · D4 · C4 · E4 · G4 · B4 · D5 · F5 · A5 · C6 · E6
```

Each note is played at its corresponding equal-tempered frequency through the Web Audio API. When a tine is played, the note name appears as a lightweight coral cue at the hit location. The hit point is converted into the model’s local coordinate system so the feedback stays attached even after the model is rotated.

## Performance decisions

The GLB is a detailed asset, so the renderer uses demand-driven frames instead of continuously rendering when nothing is changing. Camera rotation, note feedback, and short-lived hit flashes explicitly request new frames. The canvas also uses a capped pixel ratio to keep interaction responsive on high-density displays.

## Technology

- React 19
- Vite
- Three.js
- React Three Fiber
- `@react-three/drei`
- Web Audio API
- Oxlint

## Run locally

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run build
npm run lint
```

## GitHub Pages

The project includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`. It builds the Vite app with the correct repository base path, uploads `dist`, and deploys the result to GitHub Pages.

The GLB is kept in `public/` so Vite copies it into the final static build. The repository’s `.gitignore` excludes local dependencies and generated `dist` output; GitHub Actions rebuilds `dist` during deployment.

## Attribution

The 3D model is **“Kalimba” by yanix**, available at [Sketchfab](https://skfb.ly/6S6QE), and licensed under [Creative Commons Attribution 4.0](http://creativecommons.org/licenses/by/4.0/).

## Why `.oxlintrc.json` exists

`.oxlintrc.json` is the project’s Oxlint configuration. It enables the React and Oxc lint plugins and turns important React correctness checks—such as Rules of Hooks—into lint errors. It does not affect the website at runtime; it gives the project a consistent quality check through `npm run lint` and helps catch mistakes before publishing.
