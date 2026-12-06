# Design Galaxy — developer handover

Updated: 4 December 2026

This document is for the developer continuing Haitham Boghdady’s portfolio. It describes the implemented project, owner preferences, operating instructions, and remaining work. Read it alongside `README.md` and `portfolio/admin/README.md` in the repository.

## 1. Start here

- Repository: https://github.com/Hboghdady316/Modern
- Working branch: **`dev`**. Keep development on this branch. Do not merge to `main` or publish new changes without coordinating with the owner.
- Active product: **`portfolio/site/` + `portfolio/admin/`**.
- `legacy/next-template/` is the original Next.js template. It is not the active portfolio.
- The current content is in a private SQLite database. A Git clone alone does **not** contain the owner’s latest saved content and database uploads.
- Existing public preview: https://haitham-design-galaxy-preview.h-boghdady316.chatgpt.site
- The public preview is a separately exported static snapshot. Saving in the local admin does **not** automatically update that link.

## 2. Run locally

Use **Node.js 24 LTS**, which provides the built-in `node:sqlite` module.

```sh
git clone https://github.com/Hboghdady316/Modern.git
cd Modern
git switch dev
npm run admin
```

Open:

- Website: http://127.0.0.1:8080/
- Admin: http://127.0.0.1:8080/admin/

The active server uses Node built-ins; installing the old template dependencies is not necessary to start the portfolio. Three.js assets are bundled locally. Internet fonts and optional icons may load separately.

Keep the terminal running. Stop with `Ctrl+C`. If port 8080 is already used, stop the old preview or use:

```sh
ADMIN_PORT=8081 npm run admin
```

On Windows PowerShell, set the variable with `$env:ADMIN_PORT = '8081'` before running the command.

Restart the server after changing server files. Refresh the browser after editing frontend files. Folder reorganization moved the server from `admin/server.mjs` to `portfolio/admin/server.mjs`; always use the current root commands.

### Commands

| Command | Purpose |
| --- | --- |
| `npm run admin` | Active portfolio and owner editor |
| `npm run dev:portfolio` | Alias for the same server |
| `npm run test:admin` | Asset, validation, and server integration checks |
| `npm run dev` | Original Next.js template, not the portfolio |
| `npm run build` / `npm start` | Build/run the original template |

## 3. Repository structure

```text
Modern/
├── portfolio/
│   ├── site/                   Public website
│   │   ├── index.html          Homepage
│   │   ├── work.html           Conventional portfolio grid
│   │   ├── services.html       Services page
│   │   ├── contact.html        Inquiry page
│   │   ├── privacy.html        Current privacy information
│   │   ├── project.html        Reusable project detail page
│   │   ├── 404.html
│   │   ├── portfolio/          Category pages and dynamic category template
│   │   ├── css/                Galaxy theme, collection/project styles, menus
│   │   ├── js/                 Content rendering and interactions
│   │   ├── assets/             Covers, legacy uploads, bundled Three.js
│   │   └── data/content.json   Initial seed, not the live database
│   └── admin/
│       ├── index.html, app.js, style.css
│       ├── server.mjs          HTTP server and API
│       ├── store.mjs           SQLite access and public-content filtering
│       ├── public-page.mjs     Initial HTML rendering
│       ├── validation.mjs      Save/import validation
│       ├── server.test.mjs
│       ├── assets.test.mjs
│       └── README.md           Owner/server operating guide
├── legacy/next-template/       Original Next.js reference implementation
├── .portfolio-data/            Private local runtime data; ignored by Git
│   └── portfolio.sqlite
├── .github/workflows/pages.yml Static GitHub Pages deployment from main
├── .openai/hosting.json        Existing Sites project identity/configuration
├── package.json                Root commands and legacy dependencies
└── PROJECT_HANDOVER.md         This document
```

Do not move the SQLite directory into the public website or commit it to Git. Do not run deployment helpers that commit source from the owner’s working checkout without reviewing the scope.

## 4. Owner’s design and usability requirements

- Portfolio for **Haitham Boghdady — Senior Graphic Designer & AI Creative Specialist**.
- Preserve the space/Galaxy design, star field, gradients, planet visuals, and styled buttons.
- All public pages must share the same header, navigation options, profile photo/fallback, and footer.
- Internal browsing normally stays in the same tab. Header links intentionally refresh their destination, including homepage fragment links.
- Admin must be usable by a nontechnical owner: cards, descriptive buttons, photo selectors, compact styled dropdowns. Do not reintroduce photo URL inputs or pipe-separated service editors.
- New skill cards appear at the top. Adding a skill enables Skills on the homepage.
- Homepage sections can be reordered and individually shown/hidden, including Currently Learning.
- Do not publish fake results, unapproved testimonials, template GitHub statistics, or coding experience as real creative work.
- Do not publicly display the owner’s phone. Use only an approved public CV without a phone number.
- Core content must remain readable when animations, icons, or WebGL are unavailable.

The original development brief was supplied separately as `Haitham_Boghdady_Website_Development_Brief.pdf`. Ask the owner for a copy if it is not included in the handover. This document does not replace final content or design approval.

## 5. Public features already implemented

### Homepage

Nine configurable sections: homepage intro, About Me, work experience, Services I Offer, Currently Learning, Selected Work, Project Galaxy, Skills Matrix, and Contact.

`settings.homeOrder` stores their order; `settings.sections` controls visibility. Experience, services, and learning are independent sections. On older content, the layout helpers provide defaults. Empty selected-work and service sections may hide when they have nothing suitable to display.

### Portfolio

- Original categories: Social Media; Logos & Branding; Outdoors; Printings; Magazines & Catalogues; Videos.
- Visible categories keep their planets even without published projects. Their collections show “Projects coming soon.”
- Work grid, category filters/search, dedicated project URLs, related work, gallery images, optional process images, video, captions, and case-study fields.
- `View project` links open `project.html?id=<project-id>`. Thumbnail buttons open a quick artwork preview.
- Project Galaxy and Skills Matrix share `galaxy-fallback.js`, an interactive CSS planet map that does not need a GPU.
- Optional Project Galaxy WebGL mode: `/?galaxy=3d#projects`. It falls back when graphics fail. The normal view uses CSS planets.

### Shared interface

- `public-markup.js`: shared header/footer and photo markup.
- `site-header.js`: common navigation behavior and client fallback rendering.
- `site-content.js`: page content, shared profile values, visibility, and published-update notifications.
- `public-page.mjs`: the server sends the header, footer, timeline, planets, and authorized content snapshot in the initial response.
- `home-navigation.js`: aligns homepage fragments after dynamic content settles.
- `home-layout.js`: recognized section IDs, ordering, and visibility rules.
- `select-menu.js` / `select-menu.css`: shared styled dropdowns; retain native selects for form values and change events.

## 6. Admin workflow

The panel opens on **Dashboard** after sign-in. It shows category/project counts and aggregate website activity.

### Projects

1. Choose a category and project, or add one.
2. Edit the title, description, cover, and optional gallery/process photos using file pickers.
3. Set visibility to “Ready to show when I publish.” Examples remain hidden from visitors.
4. Use **Preview** to save privately and inspect the draft.
5. Use **Publish changes** to apply the complete current content document to the visitor view on that server.

“More project options” contains video, captions, credits, featured ordering, extra category membership, and case-study information. A project can appear in additional categories without creating duplicate records.

### Website details

- Identity, biography, location, availability, contact email, booking URL, professional photo, public CV, and professional links.
- Homepage layout cards with Up/Down buttons and visibility switches.
- Currently Learning cards with topic/progress/icon, reordering, and individual visibility.
- Service cards with separate title/description/process fields; qualifications and approved testimonial cards.
- Search metadata, sharing image, and Galaxy settings.

### More tools

Experience, Skills & learning, backups, and private draft saving. Services still accept legacy string entries in the data, but the editor displays cards. `service-content.js` supports old and new formats.

## 7. Data model and persistence

SQLite lives at `.portfolio-data/portfolio.sqlite` by default, or under `PORTFOLIO_DATA_DIR`.

| Table | Contents |
| --- | --- |
| `content` | Draft and published JSON documents keyed by `kind` |
| `snapshots` | Earlier editable content snapshots |
| `media` | Uploaded bytes keyed by generated filename |
| `metrics` | Daily aggregate event counts |

The database stores content documents as JSON within SQLite; this is not a normalized project/category schema. Website reads and writes go through the server, not directly from the browser.

- First run imports `portfolio/site/data/content.json` and applies startup defaults. Subsequent runs preserve the database.
- The seed contains old template data and is not authoritative. Do not overwrite an existing owner database with it.
- Uploads are stored as SQLite BLOBs. Older references may resolve from `portfolio/site/assets/uploads/`.
- Public reads filter out hidden, archived, and placeholder projects; hidden learning topics are removed. A media URL is publicly available only when referenced by published public content, unless accessed by an authenticated owner.
- `If-Match` revisions reject stale saves rather than overwriting simultaneous edits.
- Content JSON export does not include media bytes.

### Transferring the real content to the next developer

1. Stop the local server.
2. Back up `.portfolio-data/` in full.
3. Share that backup privately with the authorized developer, together with any referenced legacy uploads. Do not put it in a public repo or the hosted website.
4. On their machine, place the backup at the project’s `.portfolio-data/` path before starting the server, or set `PORTFOLIO_DATA_DIR` to the backup location.
5. Verify the admin counts, project artwork, draft state, and published website before editing.

Keep a second untouched backup. For restoration, stop the service, preserve the current database, restore the backed-up directory, then restart and verify. Arrange automated off-host backups before production launch.

## 8. Server API overview

Public routes:

- `GET /data/content.json`: filtered published content.
- `GET /data/content.json?preview=1`: draft content, owner session required.
- `GET /assets/uploads/<filename>`: authorized media, with byte-range support.
- `POST /api/inquiry`: validates and forwards an inquiry to the configured delivery integration.
- `POST /api/metric`: aggregate action counts; respects browser privacy signals.
- `/robots.txt`, and `/sitemap.xml` when a public origin is configured.

Owner routes:

- `/api/login`, `/api/session`, `/api/logout`.
- `GET /api/content`: editable content and revision.
- `PUT /api/content`: save draft; `?publish=1` also updates published content.
- `POST /api/validate`: imported content validation.
- `/api/backups` and `/api/backups/<id>`.
- `POST /api/uploads`: image, MP4/WebM, PDF, or WebVTT upload; 30 MB per file.
- `GET /api/metrics`: aggregate dashboard counts.

Review `server.mjs` for exact payloads and security requirements. Authenticated requests use a session cookie plus `X-Admin-Token`. The local server binds to loopback and checks Host/Origin. With no configured password, local sign-in is a convenience gate, not production authentication.

## 9. Hosting and sharing

### Local SQLite app

The full admin needs a Node 24 host with persistent private storage. A static host alone cannot execute this server or update SQLite.

| Environment variable | Purpose |
| --- | --- |
| `ADMIN_PORT` | Local listening port; default 8080 |
| `PORTFOLIO_DATA_DIR` | Persistent private data directory |
| `PUBLIC_ORIGIN` | Canonical HTTPS origin, without trailing slash |
| `ADMIN_PASSWORD` | Owner password; at least 16 characters for hosted mode |
| `INQUIRY_WEBHOOK` | HTTPS endpoint that actually delivers inquiry emails |
| `INQUIRY_WEBHOOK_TOKEN` | Optional bearer secret for delivery integration |
| `NODE_ENV=production` | Requires hosted configuration |

Use a same-machine HTTPS reverse proxy that preserves the canonical Host. The process intentionally listens on `127.0.0.1`. Supply credentials through hosting secrets, never committed files. Environment variables are read from the process; the server does not automatically load a `.env` file.

Sessions expire and are lost on restart. Recovery currently means rotating the owner password through the host and restarting; there is no email reset workflow. Review authentication and operational controls before internet exposure.

### Existing public snapshot

The existing Sites link is a static export of filtered published content and referenced media. It excludes the database, editor, drafts, and unused private uploads. Its contact area was exported as email links rather than a live server form.

The last publication in this chat was on 17 November 2026 (Cairo time), before the repository folder reorganization. The current `.openai/hosting.json` identifies the retained public Site and declares `dist` as its deployment output. There is no committed export script that regenerates that snapshot from this reorganized repository. Create and test one if continuing the static publishing approach.

GitHub Pages is separately configured to deploy `portfolio/site/` on pushes to `main`. That raw static deployment does not run the SQLite server. Do not use it as a substitute for the live admin or blindly publish its seed data/private media. Choose one supported production deployment path and document it.

## 10. Verification and known limits

Run:

```sh
npm run test:admin
```

Existing tests cover asset paths, content validation, owner access, draft isolation, publish/save persistence, private uploads, media ranges, backups, stale-save conflicts, inquiry forwarding with a test delivery stub, and homepage section ordering/visibility.

Browser checks performed during development included header navigation, repeated homepage reloads, visible planets and timeline, project-page navigation, photo selection, service cards, skill publishing, dropdown controls, and homepage rearrangement. These checks are not a complete automated cross-browser suite. Safari navigation problems were reported; initial HTML rendering was added to reduce dependence on late scripts. Recheck Safari and mobile devices on the intended production host.

Additional limits to review:

- New services use structured objects; unchanged legacy service strings are preserved. Restart old servers after schema/validation changes.
- Optional icons and Google Fonts still use external services. Core content must not wait on them.
- The brief’s final copy, client permissions, public CV, photo, approved outcomes, and real artwork require owner approval. Do not assume the seed’s template skills or statistics are suitable launch content.
- The local contact form needs an actual delivery provider. Test inbox receipt, failure handling, spam controls, and privacy disclosure before launch. The integration tests use a stub, not a real mailbox.
- The admin dashboard’s “ready” counts are basic UI summaries; public filtering is the authoritative visitor view.
- Local database errors have generic handling; production monitoring, uptime checks, scheduled backup retention, costs, and maintenance ownership still need agreement.
- A Node warning about module type may appear because shared frontend `.js` modules are imported from Node while root package metadata belongs to the old template. Do not change the root module type without checking both applications.

## 11. Recommended next steps

1. Receive the owner’s database backup and development brief; confirm private access and repository permissions.
2. Start the `dev` checkout and verify it uses the intended database, not a fresh seed.
3. Review the current owner content and draft changes before making edits.
4. Run the tests and a Safari/mobile smoke test of header links, timeline, planets, admin uploads, and publish/refresh.
5. Agree production hosting, domain, owner authentication, email delivery, booking provider, backup retention, and recurring costs.
6. Finish approved content and remove template filler; verify public phone privacy and all public documents.
7. Complete accessibility, media optimization, sharing/indexing, and production security review; then get owner acceptance before release.

The later client/task/invoicing dashboard is explicitly outside the portfolio scope. Continue the public website and owner content editor first.
