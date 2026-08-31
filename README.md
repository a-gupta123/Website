# Crossy Résumé

A GitHub Pages portfolio for **Aryan Gupta**: a Crossy Road-style world where gold coins unlock résumé chapters. The chicken cannot die — cars, trains, and water bounce you back to the last safe grass.

## Play

- Arrow keys, WASD, or swipe / on-screen pad to hop
- Collect coins for About, Education, Experience, Projects, Skills, and Contact
- **Skip to résumé** is there for recruiters who do not want to play
- Direct résumé link: add `?resume=1` to the URL

Edit copy anytime in `js/data.js`.

## Run locally

```bash
python3 -m http.server 4173
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173).

## Host on GitHub Pages

This site is static HTML, CSS, and JavaScript. No build step.

1. Create a GitHub repo and push this folder
2. GitHub → **Settings** → **Pages**
3. Under **Build and deployment**, choose **GitHub Actions** (this repo includes `.github/workflows/pages.yml`)
   - Or publish from the `main` / `master` branch, folder `/`

If the site is a project page (`username.github.io/repo-name/`), relative paths already work. For a user site, name the repo `username.github.io` and push to `main`.

After the first Actions run succeeds, the live URL appears on the Pages settings screen.
