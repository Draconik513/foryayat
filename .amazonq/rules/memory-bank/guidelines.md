# Development Guidelines

## Code Quality Standards

### TypeScript
- Strict typing for component props using inline interfaces or named `interface` blocks
- Explicit generic types on refs: `useRef<THREE.Group>(null!)` — use non-null assertion for R3F refs
- Type tuple arrays explicitly: `[number, number, number][]` for Three.js positions
- Use `as` casting for material access: `(ref.current.material as THREE.MeshStandardMaterial)`

### Component Structure
- Named `interface` for multi-prop components; inline types for simple ones
- Default exports for all page/scene components; named exports avoided
- Each visual concern gets its own component (single-responsibility per visual layer)
- Sub-components defined in the same file as their parent when tightly coupled (e.g. `Particle`, `Sparkles` inside `HeartScene.tsx`)

### Naming Conventions
- PascalCase for components and interfaces
- camelCase for variables, hooks, and event handlers
- SCREAMING_SNAKE_CASE for module-level constants: `PINK_COLORS`, `PHOTOS`
- Descriptive names that reflect visual role: `PhotoFrame`, `Heart3D`, `Sparkles`

---

## React Patterns

### Hooks Usage
- `useMemo` for expensive computations (particle positions, geometry data) — always with `[]` dependency for static data
- `useRef` for Three.js object mutation — never use state for animation targets
- `useCallback` for stable event handler references passed down as props
- `useEffect` with cleanup for canvas imperative animations (resize listeners, animation frames)

### Animation Pattern (R3F)
```tsx
useFrame(({ clock }) => {
  const t = clock.getElapsedTime();
  ref.current.rotation.y = t * 0.4;
  ref.current.scale.setScalar(1 + Math.sin(t * 2.5) * 0.06);
});
```
- Always use `clock.getElapsedTime()` for time-based animation — never `Date.now()`
- Mutate `.current` directly inside `useFrame`, never trigger re-renders from animation loops
- Use `instanceMatrix.needsUpdate = true` after updating instanced meshes

### Canvas Imperative Pattern (2D)
```tsx
useEffect(() => {
  let animationFrameId: number;
  const draw = (time: number) => { ... animationFrameId = requestAnimationFrame(draw); };
  window.addEventListener('resize', resize);
  animationFrameId = requestAnimationFrame(draw);
  return () => {
    window.removeEventListener('resize', resize);
    cancelAnimationFrame(animationFrameId);
  };
}, []);
```
- Always clean up event listeners and animation frames in the `useEffect` return function

---

## Three.js / R3F Patterns

### Scene Composition
- `<Canvas>` owned by a single scene component (`HeartScene`)
- Camera set declaratively: `camera={{ position: [0, 0, 6], fov: 45 }}`
- Lights defined inside `<Canvas>` as JSX: `<ambientLight>`, `<pointLight>`
- `<PresentationControls>` wraps interactive 3D objects for touch/mouse drag

### Instanced Mesh Pattern (for many identical objects)
```tsx
const mesh = useRef<THREE.InstancedMesh>(null!);
const dummy = useMemo(() => new THREE.Object3D(), []);
// In useFrame:
dummy.position.set(x, y, z);
dummy.updateMatrix();
mesh.current.setMatrixAt(i, dummy.matrix);
mesh.current.instanceMatrix.needsUpdate = true;
```

### Material Props Idiom
```tsx
<meshStandardMaterial color="#ff80ab" emissive="#ff4081" emissiveIntensity={0.8} roughness={0.1} metalness={0.6} />
```
- Always set `emissive` + `emissiveIntensity` for glowing/neon materials
- Use `transparent` + `opacity` for soft ambient glow spheres

### Html in 3D (PhotoRing)
- Use `<Html transform distanceFactor={4}>` for DOM elements in 3D space
- Set `pointerEvents: 'none'` and `zIndexRange={[0, 0]}` on `<Html>` to avoid interaction conflicts

### Heart Curve Equation (used in both HeartScene and TextHeart)
```ts
const x = 16 * Math.pow(Math.sin(t), 3);
const y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
// Outer: t from 0 to 2π, step 0.05
// Inner layers: scale s from 0.2 to 1, step 0.2; t step 0.1
```

---

## Styling Patterns

### Tailwind v4 Theme Tokens
Defined in `@theme` block in `index.css` — use as Tailwind classes:
- `text-pink-soft` → `#ff8fb1`
- `text-pink-deep` / `border-pink-deep` → `#ff4d6d`
- `font-mono` → Fira Code
- `bg-[#050505]` — near-black background, used globally

### Custom CSS Classes
- `.glow-text` — pink text-shadow glow effect, use on heading elements
- `.scanline` — animated scanline overlay, render as `<div className="scanline" />`
- `.terminal-cursor` — blinking caret, append inside terminal UI buttons

### Inline Styles for 3D/Fixed Overlays
- Use `style={{ position: 'fixed', inset: 0 }}` for full-viewport 3D canvas containers
- Use `style={{ position: 'absolute', zIndex: 20 }}` for overlays on top of canvas

### Color Palette
| Token | Hex | Usage |
|---|---|---|
| pink-soft | #ff8fb1 | Secondary text, particles |
| pink-deep | #ff4d6d | Borders, glows, accents |
| brand-red | #ff003c | Selection highlight |
| bg base | #050505 | Page background |

---

## UI / Motion Patterns

### Framer Motion (motion/react)
```tsx
<AnimatePresence mode="wait">
  <motion.div key="console" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.05 }}>
```
- Always provide unique `key` prop to `motion.div` inside `<AnimatePresence>`
- Use `mode="wait"` on `<AnimatePresence>` to ensure exit completes before enter
- `transition={{ delay: N, duration: M }}` for delayed reveal animations

### Stage Machine Pattern (App.tsx)
```tsx
const [stage, setStage] = useState<'console' | 'reveal'>('console');
```
- Use string union types for UI stages, not booleans
- Conditional render via ternary inside `<AnimatePresence>` with different `key` values

### Typewriter Component Pattern
- Driven by `useEffect` + index state incrementing with `setTimeout`
- Accepts `onComplete` callback to signal parent when typing finishes
- Keep delay configurable via prop (default 50ms)
