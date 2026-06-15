# Technology Stack

## Languages & Versions
- TypeScript ~5.8.2
- React 19.0.1 (with JSX/TSX)
- CSS (Tailwind v4)

## Core Libraries
| Library | Version | Role |
|---|---|---|
| react / react-dom | ^19.0.1 | UI framework |
| three | ^0.184.0 | 3D engine |
| @react-three/fiber | ^9.6.1 | React renderer for Three.js |
| @react-three/drei | ^10.7.7 | R3F helpers (OrbitControls, etc.) |
| motion (framer-motion) | ^12.23.24 | UI animation & transitions |
| lucide-react | ^0.546.0 | Icon set |
| tailwindcss | ^4.1.14 | Utility CSS (via Vite plugin) |
| @tailwindcss/vite | ^4.1.14 | Tailwind v4 Vite integration |
| vite | ^6.2.3 | Build tool & dev server |
| vite-plugin-singlefile | ^2.3.3 | Inlines all assets into one HTML file |
| @google/genai | ^1.29.0 | Google Gemini AI SDK (available) |
| express | ^4.21.2 | Server (available for SSR/API use) |

## Build & Dev Commands
```bash
npm install       # Install dependencies
npm run dev       # Dev server on port 3000 (host 0.0.0.0)
npm run build     # Production build (single HTML file output)
npm run preview   # Preview production build
npm run lint      # TypeScript type-check (tsc --noEmit)
npm run clean     # Remove dist/ and server.js
```

## Build Configuration Notes
- Output is a single self-contained HTML file (viteSingleFile)
- All CSS is bundled (cssCodeSplit: false)
- All assets inlined (assetsInlineLimit: 100000000)
- Path alias `@` resolves to project root
- GEMINI_API_KEY injected via `process.env` at build time
- HMR and file watching can be disabled via `DISABLE_HMR=true` env var
