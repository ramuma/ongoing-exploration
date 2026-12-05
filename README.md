# Unformed

A creative developer portfolio built with Vite, vanilla JavaScript, Three.js and GSAP. A fullscreen monochrome particle sculpture responds to mouse and touch, with three morphing studies, pause controls and reduced-motion support.

## Local development

Use Node.js 24 and npm. If you use nvm, run `nvm use` to read `.nvmrc`.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, normally <http://127.0.0.1:5173/ongoing-exploration/>. Dependencies are locked in `package-lock.json`; no API keys or environment files are needed.

## Production build and preview

```sh
npm run build
npm run preview
```

Open <http://127.0.0.1:4173/ongoing-exploration/> (or the port printed by Vite). The generated site is in `dist/`. Preview serves the compiled build; opening `dist/index.html` directly with a `file://` URL is not supported.

## Deploy to GitHub Pages

1. Create the GitHub repository and push this project to its `main` branch, including `.github/workflows/deploy.yml` and `package-lock.json`.
2. In the repository, open **Settings → Pages → Build and deployment**, then select **GitHub Actions** as the source.
3. Push to `main`, or open **Actions → Deploy to GitHub Pages → Run workflow** and select `main`. If the first push ran before Pages was enabled, rerun it after step 2.
4. Check the build and deploy jobs. The successful deployment reports the live URL in the `github-pages` environment.

For the repository `ramuma/ongoing-exploration`, the expected URL is `https://ramuma.github.io/ongoing-exploration/`. This is the intended address, not confirmation of a live deployment.

The workflow installs dependencies with `npm ci`, builds the app, uploads only `dist/`, and deploys after a successful build. It runs on every push to `main` and also supports manual execution. No `gh-pages` branch, personal access token, or custom repository secrets are required. The checkout does not retain Git credentials; the deploy job alone receives Pages and identity-token write permissions.

GitHub Pages must be available for your repository and plan. Public repositories support Pages on GitHub Free; private repositories require an eligible paid plan. See [GitHub's Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Do not change repository visibility merely to retry a failed deployment without reviewing what will become public.

### Base path and repository renames

`vite.config.js` defaults to `/ongoing-exploration/`. During deployment, `actions/configure-pages` supplies the site's actual `base_path` through `PAGES_BASE_PATH`. This accommodates renamed repositories, user sites and configured custom domains without hardcoding the owner.

To reproduce a different deployment locally, use the same path for both build and preview:

```sh
PAGES_BASE_PATH=/another-repo/ npm run build
PAGES_BASE_PATH=/another-repo/ npm run preview
```

For root hosting, use `PAGES_BASE_PATH=/`. These examples use macOS/Linux shell syntax. `PAGES_BASE_PATH` is a public build setting, not a secret. See [Vite's GitHub Pages guide](https://vite.dev/guide/static-deploy.html#github-pages).

### Asset handling

- `public/favicon.svg` and `public/fonts/InterVariable.woff2` are addressed through `%BASE_URL%` in HTML.
- Vite rewrites the font's `url('/fonts/InterVariable.woff2')` in imported CSS using the configured base path.
- The module entry and JS/CSS chunks are processed by Vite and receive deployment-safe URLs.
- GLSL vertex and fragment shaders are strings imported from `src/scene/shaders.js`; they ship inside the JS bundle, with no runtime shader fetch.
- There are no external textures or audio files. The sculpture is fully procedural.
- The existing Telegram contact URL is external and stays independent of the Pages base path.

When adding assets, import them from JavaScript or use `new URL('./asset.ext', import.meta.url)`. For runtime URLs pointing into `public/`, prefix the filename with `import.meta.env.BASE_URL` instead of hardcoding a root URL.

## Repository hygiene

`.gitignore` excludes dependencies, generated builds, logs, local test artifacts, environment files, private-key files and common credential locations. Keep the lockfile tracked. Never put secrets into frontend code or `VITE_*` variables: client bundles are public. An `.env.example`, if added, must contain placeholders only. Ignoring a file does not remove it from existing Git history.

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
- `.github/workflows/deploy.yml` builds and deploys GitHub Pages.

The scene uses one Points draw call, 64,000 particles on desktop and 28,000 on compact screens. Pixel ratio is capped at 1.75 (1.5 on compact screens). Static particle buffers are uploaded once; deformation occurs in the vertex shader. Hidden tabs and paused motion stop requestAnimationFrame. There are no textures, post-processing passes or per-particle JavaScript updates.

Inter is self-hosted under the SIL Open Font License; see `public/fonts/OFL.txt`.
