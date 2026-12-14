# Complete cover previews in project cards

Owner request, 14 December 2026 (Cairo): review every project cover, make all cover details visible in the outside cards, and publish immediately after verification.

Project cards now use a 16:9 frame with `object-fit: contain`. Covers retain their full composition, including the two existing 3:2 covers, which receive side space rather than cropping. Category thumbnails use the same frame. Removed the category thumbnail hover enlargement because it clipped the edges again. The shared cards cover Work, homepage selections and related projects.

Category thumbnails and their preview dialog now resolve both supported local asset path forms (`assets/...` and `../assets/...`). This fixes the Aman cover falling back to a placeholder on the Social Media category page. The original cover files, logos, project content, publication timestamps and ordering are unchanged. Updated stylesheet and category module cache versions in every public page, retaining the conditional loading bootstrap.

Local browser review:

- Work: all 17 covers loaded from the original project asset paths, displayed completely. Native sizes: 1672x941 and 1536x1024.
- Categories: Social Media 5, Logos & Branding 12, Outdoors 0, Printings 8, Magazines & Catalogues 3, Videos 1. All 29 thumbnails matched the corresponding original Work cover source, loaded successfully and used containment with no scale transform.
- Homepage: 3 featured covers loaded and contained. Project detail: 3 related project cards used containment.
- Desktop: client width and scroll width 1265px. Work at 320px viewport: both 305px, one column. Social Media at 390px viewport: both 375px, full cover, no scale transform. Temporary viewport override restored.
- Aman category preview opened the original 1672px-wide cover and closed correctly. Final category review reported no browser errors.

Validation from `Modern`: `node --test portfolio/admin/server.test.mjs portfolio/admin/assets.test.mjs` — 12 passed, 0 failed, 0 skipped. This is the exact underlying `test:admin` package command; the npm executable was unavailable in this shell. `git diff --check` passed. Production deployment and live verification are recorded in the private cover review publication proof after release.
