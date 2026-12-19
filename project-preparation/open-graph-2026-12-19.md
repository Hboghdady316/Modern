# Website Open Graph sharing image

Owner request, 19 December 2026 (Cairo): create an image that appears when sharing the website on LinkedIn and WhatsApp.

Generated a personal portfolio banner with the built-in `image_gen` tool, using the existing HB favicon as the brand reference. The banner contains Haitham Boghdady's name, current Senior Graphic Designer & AI Creative Specialist role, website address, midnight background, cyan/violet glow and lime HB mark. The source prompt and generated PNG are retained privately in `.portfolio-data/og-image-review/`.

Public asset: `portfolio/site/assets/social/haitham-boghdady-og-2026-12-19.jpg`, 1200x630, JPEG, 119973 bytes. The 1734x907 generation was uniformly downscaled and centered without cropping or changing its proportions, then encoded at JPEG quality 90. SHA-256: `d99770ac70b9ac40b4f103513e0e2c330c36f14ed21e54f6a9812ec323e7618a`.

The homepage now serves the complete Open Graph title, description, URL, site name, image URL, secure image URL, MIME type, dimensions and alternative text directly in the HTML head. Added a canonical homepage URL and a Twitter large-image card using the same asset. Updated the homepage document title to match the owner's current role. Existing loading, transitions, content, published projects and other pages are unchanged.

Sharing requirements were checked against [LinkedIn's website sharing guidance](https://www.linkedin.com/help/linkedin/answer/a521928). The public image URL is HTTPS, versioned in its filename and does not require a query string, login or JavaScript. This release prepares the homepage link preview; an older preview cached by a sharing platform may require a refresh.

Validation from `Modern`: `node --test portfolio/admin/server.test.mjs portfolio/admin/assets.test.mjs` — 15 passed, 0 failed, 0 skipped. Added an artifact integration check for static tags, absolute image URL, matching real JPEG dimensions, declared MIME type and platform size budget. Visual review of the final JPEG and `git diff --check` passed. Production deployment, crawler-style requests and exact asset checksum verification are recorded in the private publication proof after release.

Generation prompt summary (built-in tool): create a wide 1.91:1 OG banner for hboghdady.com, matching the site's midnight/cyan/violet palette and lime HB identity; large exact text “HAITHAM / BOGHDADY”, “Senior Graphic Designer / & AI Creative Specialist”, and “hboghdady.com”; generous safe margins; no people, device mockups, client artwork or extra slogans. Full prompt: `.portfolio-data/og-image-review/generation-prompt.txt`.
