# Zobatech Aluminium

Static marketing site for Zobatech Global Link Limited (Zobatech Aluminium).

## Run locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Deploy on Render

This repo includes `render.yaml` for a Render Static Site.

1. Push this repository to GitHub.
2. In Render, create a new **Blueprint** or **Static Site** from the repo.
3. Render will publish the repository root as the static site (no build command).

The site is fully static (`index.html` + `assets/`), so no server runtime is required.
