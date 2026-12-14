# Compact collection toolbar

Owner request, 14 December 2026 (Cairo): put the filters in one row, use icon-only grid/list buttons, and reduce the category and sorting dropdown widths.

Moved the view controls into the existing collection toolbar on Work and every category page. Removed their separate display row and outer group frame. The two 44px icon buttons retain accessible labels, hover titles, pressed state, keyboard activation and collection targets. The Work project count stays below the toolbar.

Desktop category/sort fields are 168px wide, or 144px at 901–1100px. Search fills the remaining space. Filter chips remain on one line; their strip can scroll within the toolbar if space is limited. On tablet and mobile, category and sort share a row, search has its own row, and compact view icons remain 44px targets. Selected dropdown labels truncate visually when necessary; the option menus retain their full text.

Local review:

- Work at 1280px: category, sort, search, Project Galaxy and both view buttons have identical bottom positions; dropdowns 168px, icons 44px. At 1024px: one row, 144px dropdowns, client/scroll width both 1009px.
- All six category pages: controls share one row, icon-only buttons, 168px sort field, client/scroll width both 1265px. Filter chip padding accounts for a 2px difference in control bottoms.
- Work interactions: actual custom category and sort menus, Logos & Branding + Name A to Z + Beit search, one matching project, Enter switches view and preserves all parameters.
- Work and Social Media at 320px: client/scroll width both 305px. Mobile category dropdown remains inside the viewport, Escape closes it, icon targets remain 44x44px. Category at 768px: client/scroll width both 753px. Temporary viewport override restored. No final category browser errors.

From `Modern`: `node --test portfolio/admin/server.test.mjs portfolio/admin/assets.test.mjs portfolio/site/js/project-sorting.test.mjs` — 16 passed, 0 failed, 0 skipped. Syntax and `git diff --check` passed. Production deployment and live verification are recorded in the private compact-toolbar publication proof after release. Project content, original covers, publication dates and sorting rules are unchanged.
