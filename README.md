# Kalimba — K.01 System

![Kalimba](./Kalimba-ui.png)

Kalimba began with a simple creative prompt: take a 3D kalimba asset and make it feel less like an object placed on a webpage, and more like an instrument being presented in a gallery, a workshop, or an industrial product manual.

The result is a full-screen interactive showcase where the kalimba is the hero object. The interface does not compete with it through conventional cards, panels, or button-heavy controls. Instead, it surrounds the instrument with annotations, specifications, rules, and quiet invitations to interact.

## Design language

The interface is inspired by industrial product manuals, experimental editorial layouts, and museum-style product showcases. The kalimba is treated as the central artifact, surrounded by technical annotations instead of traditional UI components.

### Editorial grid

The composition is intentionally asymmetric. Generous negative space gives the instrument room to breathe, while the surrounding labels create a measured visual frame. Information sits at the edges so the eye repeatedly returns to the object at the center.

### Swiss / industrial typography

Bold uppercase type, numeric hierarchy, and compact technical labels create the feeling of a designed system. The typography is functional and declarative: it names, indexes, annotates, and directs without becoming ornamental.

### Monochromatic palette

The visual identity is built from a restrained pink-and-green palette, with coral appearing only as feedback when a note is played. Limiting the color system keeps the page quiet and makes every interaction feel intentional.

### Technical metadata

Specifications, frequency, material, origin, and serial information reinforce the feeling of interacting with a physical product rather than navigating a conventional website. The metadata gives the object a sense of presence, history, and designed purpose.

### Interaction as instrument

The interface encourages direct manipulation instead of asking the user to operate a control panel. Dragging rotates the system. Clicking the metal tines plays it. The kalimba itself is the primary interface.

### Minimal visual language

Thin rules, restrained arrows, vertical annotations, and clean spacing carry the visual structure. There is no decorative layer added for its own sake; every mark either establishes hierarchy, explains an interaction, or frames the object.

### Product-centric experience

Every layout decision keeps the kalimba in focus. The page blends the authority of an interactive hardware manual with the intimacy of a small musical instrument, turning a static 3D asset into something that can be explored, heard, and handled.

## The experience

The 3D model occupies the center of the viewport as a quiet, tactile presence. Around it, the navigation, instructions, metadata, and attribution behave like printed matter arranged around a product display.

The left-side annotations explain the two essential gestures: click the tines to play and drag to rotate the system. The right-side attribution follows the same vertical language, keeping the credit visible without breaking the composition. The bottom specification grid completes the feeling of a catalogued instrument.

The kalimba uses a standard 17-note C-major layout, mapped from left to right:

```text
D6 · B5 · G5 · E5 · C5 · A4 · F4 · D4 · C4 · E4 · G4 · B4 · D5 · F5 · A5 · C6 · E6
```

When a tine is played, the note name appears as a small coral signal at the point of contact. The feedback is deliberately lightweight: a momentary annotation rather than a permanent interface element.

## Attribution

The 3D model is **“Kalimba” by yanix**, available at [Sketchfab](https://skfb.ly/6S6QE), and licensed under [Creative Commons Attribution 4.0](http://creativecommons.org/licenses/by/4.0/).

## Run locally

```bash
npm install
npm run dev
```

## GitHub Pages

The project includes a GitHub Pages workflow at `.github/workflows/deploy-pages.yml`. It publishes the static experience with its local GLB asset and automatically applies the repository base path required by Vite.
