# Default project presentation and publication

Owner preference recorded on 13 December 2026, Cairo: use the presentation approach of Creamy Dip and YUKIDAMA for future projects automatically. This includes a separate portfolio cover, an introduction, chapters suited to the artwork, a project palette, original artwork, responsive layouts, enlargement and swipe navigation, and production verification.

1. Read the latest source and matching prepared record. Preserve other edits and published work.
2. Inspect all supplied images. Separate complete panels as appropriate; retain meaningful annotations. Use confirmed details only in the description, typography and palette.
3. Prepare local assets in `portfolio/site/assets/projects/<id>/`, keeping original artwork intact. Record sources, crops, dimensions and output checksums in the project record.
4. Create a landscape cover with a clear, bold category label. Do not introduce invented products or client claims.
5. Use `brandBook` for chapter-based identity presentations or `flavourSystem` for a flavour identity. Choose chapter titles and layouts based on the actual work. Set optional validated `brandBook.theme` colours for the presentation; provide readable text contrast.
6. Add one public project record under the correct category in `portfolio/site/data/content.json`. Use `extraCategories` where supported by the artwork. Mark visible only when ready. Run `node portfolio/scripts/stamp-publications.mjs` to record first publication timestamps before committing. The default order uses this website publication time, so new projects appear first; do not change an existing project's timestamp for a cover or content update.
7. Update the prepared project JSON, batch, CSV and README. Keep any existing local editable content/import in sync without overwriting newer work.
8. Run `npm run test:admin`, validate public and editable content, check local assets and `git diff --check`. Review desktop and mobile, including 320px width, chapter navigation, enlargement, image navigation and swipe. Check the existing custom presentations after shared renderer changes.
9. Commit and push the authorized publication to `main`. Confirm GitHub Pages succeeds for that commit and verify the deployed page, content and assets. Report the published link and the next item in the queue.

For future projects, apply this workflow without a repeated instruction or an extra approval step unless the owner asks to review before publishing.
