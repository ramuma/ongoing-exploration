# Unformed

An anonymous creative developer portfolio prototype: a living monochrome particle sculpture with restrained Swiss typography.

## Run

```sh
npm install
npm run dev
```

```sh
npm run build
npm run preview
```

## Explore

- Move the pointer near the sculpture or touch its surface to disperse nearby particles.
- Select **Continuum**, **Fold**, or **Drift** to morph between three studies.
- **Pause motion** freezes the work. Reduced-motion preferences start with a still frame.
- **Information** opens a brief description; Escape closes it.

## Structure

- `src/scene/geometry.js` creates deterministic parameter samples.
- `src/scene/shaders.js` defines procedural shapes and GPU pointer repulsion.
- `src/scene/ParticleScene.js` owns rendering, resize, lifecycle and animation state.
- `src/main.js` connects accessible HTML controls to the scene.
- `src/style.css` controls the responsive composition.

The scene uses one Points draw call, 64,000 particles on desktop and 28,000 on compact screens. Pixel ratio is capped at 1.75 (1.5 on compact screens). Static particle buffers are uploaded once; deformation occurs in the vertex shader. Hidden tabs and paused motion stop requestAnimationFrame. There are no textures, post-processing passes or per-particle JavaScript updates.

Inter is self-hosted under the SIL Open Font License (see `public/fonts/OFL.txt`). No personal contact details or client claims are included.
