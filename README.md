# jihochoi.github.io

Personal academic website of Jiho Choi — <https://jihochoi.github.io/>

A static site served by GitHub Pages (no build step).

## Structure

| Path | Contents |
| --- | --- |
| `index.html` | Page shell: head/meta, navbar, footer, and the section order |
| `sections/*.html` | One HTML fragment per section, loaded by `section-loader.js` |
| `data/publications.json` | Publication list (schema documented in the file's `_schema`) |
| `assets/js/publications-renderer.js` | Renders publications from the JSON, All / Selected filter, thumbnail zoom |
| `assets/js/section-loader.js` | Fetches section fragments, then runs the page initializers |
| `assets/cv/JihoChoi_CV_YYYY_MM.pdf` | CV, named by the month of its last update; compiled from the separate LaTeX CV repo (Overleaf) |
| `assets/images/publications/` | Publication thumbnails |
| `visitor-log/` | Cloudflare Worker for visitor logging (deployed separately) |

## Updating

- **Publication**: add an entry to `data/publications.json` and a thumbnail to
  `assets/images/publications/`.
- **CV**: recompile the LaTeX CV on Overleaf, save it as
  `assets/cv/JihoChoi_CV_YYYY_MM.pdf` (e.g. `JihoChoi_CV_2026_12.pdf`), delete the
  previous one, and update the CV link in `sections/home.html`.
- **Section**: edit its fragment in `sections/`. To add one, add a
  `<div data-section="sections/....html">` container in `index.html`.

## Local preview

Sections and publications are loaded with `fetch`, so open the site through a
local server rather than `file://`:

```sh
python3 -m http.server 8000
# → http://localhost:8000/
```

## References

- Template: [TemplateMo Boxer](http://www.templatemo.com/tm-446-boxer)
- Icons: [Font Awesome](https://fontawesome.com/)
- Favicon: [favicon.io](https://favicon.io/favicon-generator/)
