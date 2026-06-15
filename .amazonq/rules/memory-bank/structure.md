# Project Structure

## Directory Layout
```
heart-main/
├── src/
│   ├── App.tsx              # Root component — stage machine (console → reveal)
│   ├── main.tsx             # React entry point
│   ├── index.css            # Global styles, Tailwind, custom animations
│   └── components/
│       ├── HeartScene.tsx   # Three.js canvas scene, orchestrates 3D heart
│       ├── PhotoRing.tsx    # Rotating 3D ring of photo planes around heart
│       └── TextHeart.tsx    # Floating text particles forming heart shape
├── index.html               # HTML shell
├── metadata.json            # App name/description metadata
├── vite.config.ts           # Vite + Tailwind + singlefile build config
├── tsconfig.json            # TypeScript config
└── package.json
```

## Core Components & Relationships
- `App.tsx` owns the two-stage state machine (`console` | `reveal`) and renders either the terminal UI or `HeartScene`
- `HeartScene.tsx` is the Three.js `<Canvas>` host; it composes `PhotoRing` and `TextHeart` inside the 3D scene
- `PhotoRing.tsx` renders textured mesh planes in a circular orbit around the heart
- `TextHeart.tsx` renders instanced/particle text positioned in a heart curve

## Architectural Patterns
- Two-stage UI state machine in root component
- Component-per-visual-layer: each 3D visual concern is isolated to its own component
- React Three Fiber for declarative 3D scene composition
- Framer Motion (`motion/react`) for 2D UI transitions
- Tailwind CSS v4 (Vite plugin) for utility styling
- Single-file build: all assets inlined, no external dependencies at runtime
