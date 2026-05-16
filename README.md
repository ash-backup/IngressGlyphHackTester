# Ingress Glyph Hack Simulator

Practice drawing and memorizing Ingress glyphs with customizable sequences and speed tracking. Built with Vite, React 19, and Tailwind CSS.

## Run locally

Demo URL:
https://ash-backup.github.io/IngressGlyphHackTester/

**Prerequisites:** Node.js (LTS recommended)

1. Install dependencies: `npm install`
2. Start dev server: `npm run dev` (default: port 3000)
3. Production check: `npm run build` then `npm run preview`

To simulate a GitHub **project site** path when running `build` / `preview` locally, set `GITHUB_PAGES_BASE=/your-repo-name/` (see [.env.example](.env.example)).

## Deploy to GitHub Pages

1. In the repository: **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Push to `main` or `master`. The workflow [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) builds with `GITHUB_PAGES_BASE=/<repository name>/` and deploys `dist/`.
3. Open `https://<username>.github.io/<repository>/`.

For a user/org root site (`https://<username>.github.io/` with no repo path), set `base` to `'/'` (omit `GITHUB_PAGES_BASE` in the workflow).
