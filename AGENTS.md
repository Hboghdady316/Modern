# Portfolio publishing

The portfolio website is `portfolio/site`, deployed from `main` to https://hboghdady.com by GitHub Pages. The original unused Next.js template has been removed. Root development commands run the local portfolio editor; `npm run build` prepares public SEO metadata and validates the static site. Generated project sharing pages in `portfolio/site/projects` come from `project.html` and published content; edit the sources and rebuild.

## Page loading and transitions

Public pages list their page modules in `portfolio-render-module` meta tags. The synchronous `loading-screen.js` script runs immediately after the import map and inserts those modules during head parsing. It paints the entry splash while initial data loads and blocks rendering only for internal navigations to preserve shared element snapshots. Keep this conditional bootstrap instead of adding static render-blocking scripts, and do not make the bootstrap async or defer. When changing a module, update its version in both the import maps and these meta tags.

All public floating panels use an icon-only X button with an accessible close label and the shared `bindBackdropClose` helper from `dialog-controls.js`. Preserve the primary pointer guard so clicks inside the frame, text selection and drags from inside to outside do not dismiss a panel. Use a custom close callback when a panel also manages navigation state or scroll locking.

Project lists default to newest first by website publication time (`publishedAt`), including Work, category collections, homepage selections and related work. Preserve explicit visitor sorting choices. The project year describes when the design was created and does not control this order. Before publishing new projects through Git, run `node portfolio/scripts/stamp-publications.mjs`; the admin publisher stamps them automatically. Preserve the original publication timestamp when editing covers or content.

## Standing owner preference

The owner established the Creamy Dip and YUKIDAMA presentation approach as the default for all future portfolio projects on 13 December 2026 (Cairo). Apply it without asking the owner to repeat these instructions:

- Review the supplied original artwork and the prepared project record before writing descriptions or choosing a category.
- Create a separate landscape portfolio cover from the brand identity, with a bold, readable category label. Keep the gallery artwork faithful to the supplied originals.
- Build a project-specific presentation with a short introduction and meaningful chapters. Use the project's palette and appropriate layouts; adapt the structure to the work instead of forcing every project into the same sections.
- Split composite artwork only at panel boundaries, retain meaningful diagrams and notes, and prepare local web assets without redrawing, recolouring or inventing original deliverables.
- Use the existing gallery viewer, including enlargement, navigation and mobile swipes. Give every image a descriptive caption.
- Preserve existing projects and classifications; use additional categories rather than duplicate project records.
- Validate content, run the relevant admin tests, and review desktop and mobile layouts and gallery interactions before publishing. After publishing, verify the production page and assets.
- Keep the project preparation record, batch counts and queue current. State the next project after a successful publication.

When the owner provides artwork and asks to publish or continue publishing, the owner authorizes completing the cover, presentation and production publication after verification. No additional cover approval is needed unless requested for that project. A review-only request does not authorize publication.

See `project-preparation/PUBLISHING-WORKFLOW.md` for the implementation checklist.
