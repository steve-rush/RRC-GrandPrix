# RRC Grand Prix – public standings on GitHub Pages

This folder is the public standings website: `index.html` (the page) and `logo.webp` (the club logo). Surnames are shortened to an initial (e.g. "Steve R.") and only points are shown: no times, ages or full names.

- Repo: https://github.com/steve-rush/RRC-GrandPrix
- Live site: https://steve-rush.github.io/RRC-GrandPrix/
- GitHub Pages serves this `docs/` folder from the `main` branch (repo **Settings → Pages**: *Deploy from a branch*, `main`, `/docs`).

## Updating after new results
**Easiest:** ask Claude to "update the public page". Claude reads the results straight from the Grand Prix app, rebuilds this page with the app's own code (`tools/build-public.js`) and pushes it to `main`. A daily scheduled task does the same each evening, and skips the update when nothing has changed.

**By hand (fallback):**
1. In the Grand Prix app, go to **Settings → Public standings page** and click **Copy public standings page**.
2. On GitHub, open `docs/index.html`, click the **pencil** (Edit this file), select everything (Ctrl+A), paste (Ctrl+V) and click **Commit changes**.

The site updates within a couple of minutes. `logo.webp` only needs changing if the logo changes.
