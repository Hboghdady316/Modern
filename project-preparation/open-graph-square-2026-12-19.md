# Square logo sharing image, version 2

Owner feedback, 19 December 2026 (Cairo): the wide sharing banner was cropped in the small WhatsApp thumbnail. Replace it with a square image, optionally containing only the logo, so the complete mark is visible.

Created a logo-only square with the built-in `image_gen` tool using the existing HB favicon as its reference. The lime HB mark is centered on a midnight background with generous safe margins and no small text. Reviewed the image at its full size and as a 120x120 thumbnail; the full circular mark remains visible. The source prompt and generation are preserved privately in `.portfolio-data/og-square-review/`.

Public image: `portfolio/site/assets/social/haitham-boghdady-og-square-v2-2026-12-19.jpg`, 1200x1200 JPEG, 116485 bytes. The 1254x1254 generation was uniformly resized, with no cropping or aspect-ratio changes. SHA-256: `91e3c7032bab48b986b1efeb230d24ef0cd7b34c28461fa5288fd7cac77bb0da`.

The homepage now references this new filename in Open Graph, its secure-image URL and Twitter metadata. Both declared image dimensions are 1200. Alternative text describes the logo-only square, and Twitter uses a square `summary` card. The previous wide asset remains available at its original URL. Page title, description, project content and layout are unchanged.

Validation from `Modern`: `node --test portfolio/admin/server.test.mjs portfolio/admin/assets.test.mjs` — 15 passed, 0 failed, 0 skipped. The existing sharing integration test now verifies the actual square JPEG dimensions and corresponding metadata. `git diff --check` passed. Production crawler-style requests and exact checksum verification are recorded in the private square-image publication proof after release.

Generation prompt summary (built-in tool): create a 1:1 logo-only sharing image with the supplied official HB mark centered on #0b1021, approximately 70% canvas occupancy, equal safe margins, faithful lime monogram and original circle strokes, no name/role/site text, no extra symbols or orbital trails. Full prompt: `.portfolio-data/og-square-review/generation-prompt.txt`.
