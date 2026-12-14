# Grid and list project views

Owner request, 14 December 2026 (Cairo): add a choice between Grid view and List view for browsing projects.

Added a shared pair of labelled icon buttons to Work and all category collections, including dynamic categories and empty collections. The active button exposes `aria-pressed`; both buttons target the collection using `aria-controls` and support native keyboard activation. Work retains its grid default, while category pages retain their list default.

Work list mode uses horizontal cover/title/category rows. Category grid mode uses responsive cards with the existing descriptions, tags, preview buttons and project links. All covers retain containment. At small widths the view buttons remain alongside each other with 44px touch targets. No project content, cover artwork, publication dates or sorting rules changed.

The selected view is stored in the current URL. Reload and browser Back restore it. Switching views preserves the current search, filter, sort, dynamic category ID and draft-preview parameter. Rendering the filtered results does not reset the view or duplicate its controls. Updated module import maps, render metadata and collection stylesheet versions while retaining the conditional page-loading bootstrap.

Local browser verification:

- Work: both directions, 17 projects with unchanged order, active button states, native Enter activation, list reload with Aman search + Social Media category + Oldest first, empty search results, and browser Back after opening a project.
- Categories: both modes for Social Media (5), Logos & Branding (12), Outdoors (0), Printings (8), Magazines & Catalogues (3), Videos (1). Counts stable, all covers contained, no desktop horizontal overflow.
- Social Media: grid reload, Campaigns filter + Aman search, original artwork preview opens and closes, list mode preserves the filter and query.
- Dynamic category: changing from grid to list preserves `id=social-media`.
- Work and category modes at 320px: client width and scroll width both 305px, side-by-side 44px controls. Work list at 390px: both widths 375px. Temporary viewport override restored. Final category review reported no browser errors.

From `Modern`, `node --test portfolio/admin/server.test.mjs portfolio/admin/assets.test.mjs portfolio/site/js/project-sorting.test.mjs` passed all 16 tests with no failures or skips. `git diff --check` passed. Production release and browser verification are recorded in the private collection-view publication proof after deployment.
