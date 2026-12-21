# Design portfolio

For the owner walkthrough, local preview, SQLite backups, and hosted setup, see the [admin guide](../../admin/README.md).

The live Work grid, Project Galaxy, category collections, and project detail pages read `data/content.json`. Category dialogs use the existing covers of published design projects. When served by `npm run admin`, pages instead read the published database view. Signed-in owners can use Preview draft to review local changes. Keep unpublished artwork in the private editor until approved for publication.

No database or private snapshot should be exported to static hosting. Local SQLite saves do not update GitHub Pages. Publish approved public content and its referenced assets through the repository.

The default Galaxy map uses CSS planets and does not require WebGL. The optional 3D view is available at `/?galaxy=3d#projects` and falls back to the same planet map if graphics are unavailable.
