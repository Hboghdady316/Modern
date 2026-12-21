# Haitham Boghdady — Design Galaxy

The public website is `portfolio/site`, published from `main` to https://hboghdady.com by GitHub Pages. From the repository root, run `npm run admin` (or `npm run dev`) with Node.js 24 for the local editor. No package installation is required; the editor uses Node.js built-in modules.

- [Portfolio preview](http://127.0.0.1:8080/)
- [Owner admin](http://127.0.0.1:8080/admin/)

Repository layout:

| Folder | Purpose |
| --- | --- |
| [`portfolio/site/`](portfolio/site/) | Public website pages, styles, scripts, and assets |
| [`portfolio/admin/`](portfolio/admin/) | Owner editor, SQLite server, and regression tests |
| `.portfolio-data/` | Private local SQLite database and uploaded content; ignored by Git |
| `.github/` and `.openai/` | Publishing configuration |

Use the [admin guide](portfolio/admin/README.md) for content editing and backups. Run `npm test` for the existing regression suites and `npm run build` to validate the static site before publishing. The static website and the local editor are separate: saving a local draft does not publish it to GitHub Pages.
