import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createAdminServer } from './server.mjs';
import { validateContent } from './validation.mjs';
import { publicContent, mediaReferences, openStore } from './store.mjs';
import { renderProjectVideos } from '../site/js/project-videos.js';
import { renderBrandPresentation } from '../site/js/brand-presentation.js';
import { stampProjectPublications } from './publications.mjs';
const original = JSON.parse(await readFile(new URL('../site/data/content.json', import.meta.url), 'utf8'));

function privateProjectFixture() {
    const content = structuredClone(original);
    for (const category of content.categories) category.projects = [];
    content.categories[0].projects.push({
        id: 'private-test-project', title: 'Private test project', platform: 'Facebook',
        format: 'Post', description: 'An isolated fixture for draft and publishing checks.',
        image: '../assets/placeholder.svg', videoUrl: '', placeholder: true, visible: true,
    });
    return content;
}

test('older editable stores recover publication dates without overwriting owner edits or existing dates', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'portfolio-publication-history-'));
    const seed = path.join(directory, 'seed.json');
    await writeFile(seed, JSON.stringify(original));
    let store;
    try {
        store = openStore(path.join(directory, 'db'), seed);
        const expected = original.categories[0].projects[0].publishedAt;
        const retained = '2020-01-01T00:00:00.000Z';
        for (const kind of ['draft', 'published']) {
            const content = JSON.parse(store.get(kind));
            content.profile.tagline = 'Owner edit ' + kind;
            delete content.categories[0].projects[0].publishedAt;
            content.categories[0].projects[1].publishedAt = retained;
            store.put(kind, JSON.stringify(content));
        }
        store.db.close();
        store = openStore(path.join(directory, 'db'), seed);
        for (const kind of ['draft', 'published']) {
            const content = JSON.parse(store.get(kind));
            assert.equal(content.profile.tagline, 'Owner edit ' + kind);
            assert.equal(content.categories[0].projects[0].publishedAt, expected);
            assert.equal(content.categories[0].projects[1].publishedAt, retained);
        }
    } finally {
        store?.db.close();
        await rm(directory, { recursive: true, force: true });
    }
});

test('publication timestamps are created only on publish and retained across edits and restoration', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    project.placeholder = false;
    const first = '2026-12-13T08:00:00.000Z', later = '2026-12-14T08:00:00.000Z';
    const previous = structuredClone(content);
    stampProjectPublications(content, previous, { now: first });
    assert.equal(project.publishedAt, undefined);
    stampProjectPublications(content, previous, { publish: true, now: first });
    assert.equal(project.publishedAt, first);
    const published = structuredClone(content);
    project.publishedAt = later;
    project.title = 'Updated artwork';
    stampProjectPublications(content, published, { publish: true, now: later });
    assert.equal(project.publishedAt, first);
    delete project.publishedAt;
    project.visible = false;
    stampProjectPublications(content, published, { now: later });
    assert.equal(project.publishedAt, first);
    project.visible = true;
    content.categories[0].projects.push({ ...project, id: 'new-project', publishedAt: first });
    stampProjectPublications(content, published, { publish: true, now: later });
    assert.equal(project.publishedAt, first);
    assert.equal(content.categories[0].projects[1].publishedAt, later);
    validateContent(content);
    project.publishedAt = '2026-02-30T08:00:00.000Z';
    assert.throws(() => validateContent(content), /publication date/);
});

test('skills allow unassigned proficiency and retain valid zero and numeric ratings', () => {
    const content = privateProjectFixture();
    const skill = { name: 'Brand Identity Design', category: 'Branding', color: '#00d4e5', description: 'Logo design and visual identity systems.' };
    content.skills = [skill];
    assert.doesNotThrow(() => validateContent(content));
    for (const value of [null, 0, 85, 100]) {
        skill.level = value;
        assert.doesNotThrow(() => validateContent(content));
        assert.equal(publicContent(JSON.stringify(content)).skills[0].level, value);
    }
    for (const value of [-1, 101, '85', '', NaN]) {
        skill.level = value;
        assert.throws(() => validateContent(content), /Skill level/);
    }
});

test('project sorting dates accept exact calendar dates and reject invalid dates', () => {
    const content = privateProjectFixture(), project = content.categories[0].projects[0];
    for (const value of ['', '2024-02-29', '2019-08-12']) {
        project.projectDate = value;
        assert.doesNotThrow(() => validateContent(content));
    }
    for (const value of ['2023-02-29', '2024-02-30', '2024-13-01', '2024', null, 2024]) {
        project.projectDate = value;
        assert.throws(() => validateContent(content), /Project date/);
    }
});

test('content validation rejects unsafe URLs and duplicate project IDs', () => {
    validateContent(structuredClone(original));
    const serviceCards = structuredClone(original);
    serviceCards.profile.services = ['Legacy title | Legacy description | Legacy process', { title: 'Visual identity', description: 'Research | strategy', process: '' }];
    assert.doesNotThrow(() => validateContent(serviceCards));
    serviceCards.profile.services[1].title = '';
    assert.throws(() => validateContent(serviceCards), /Service 2 title/);

    const bad = privateProjectFixture();
    bad.categories[0].projects[0].image = 'javascript:alert(1)';
    assert.throws(() => validateContent(bad), /HTTP/);
    const duplicate = privateProjectFixture();
    duplicate.categories[1].projects.push(duplicate.categories[0].projects[0]);
    assert.throws(() => validateContent(duplicate), /unique/);
});

test('flavour presentations use existing artwork and bounded colour palettes', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    project.galleryImages = ['../assets/placeholder.svg', '../assets/placeholder.svg'];
    project.flavourSystem = {
        headline: 'One identity, many flavours', introduction: 'A colour system for the range.', masterIndex: 0,
        variants: [{ name: 'Red', logoIndex: 0, tubIndex: 1, palette: ['#ff3047', '#ffffff'] }],
    };
    assert.doesNotThrow(() => validateContent(content));
    project.flavourSystem.variants[0].tubIndex = 2;
    assert.throws(() => validateContent(content), /reference a gallery image/);
    project.flavourSystem.variants[0].tubIndex = 1;
    project.flavourSystem.variants[0].palette = ['url(https://example.com/pixel)'];
    assert.throws(() => validateContent(content), /six-digit hex/);
});

test('brand chapters reject missing artwork, unsafe colours and unsupported layouts', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    project.galleryImages = ['../assets/placeholder.svg'];
    project.brandBook = {
        headline: 'A dessert identity', introduction: 'Logo and applications.', masterIndex: 0,
        typeface: 'Example Regular', captions: ['Primary logo'],
        palette: [{ name: 'Pink', colour: '#f38ba0' }],
        chapters: [{ title: 'Logo', description: '', imageIndexes: [0], layout: 'wide' }],
    };
    assert.doesNotThrow(() => validateContent(content));
    project.brandBook.chapters[0].imageIndexes = [1];
    assert.throws(() => validateContent(content), /reference a gallery image/);
    project.brandBook.chapters[0].imageIndexes = [0];
    project.brandBook.palette[0].colour = 'url(https://example.com/pixel)';
    assert.throws(() => validateContent(content), /six-digit hex/);
    project.brandBook.palette[0].colour = '#f38ba0';
    project.brandBook.chapters[0].layout = 'unsafe-layout';
    assert.throws(() => validateContent(content), /layout/);
    project.brandBook.chapters[0].layout = 'wide';
    project.brandBook.theme = { background: '#f4f7f1', heading: '#24691b' };
    assert.doesNotThrow(() => validateContent(content));
    project.brandBook.theme.heading = 'url(https://example.com/pixel)';
    assert.throws(() => validateContent(content), /six-digit hex/);
    project.brandBook.theme = { unknown: '#ffffff' };
    assert.throws(() => validateContent(content), /theme colour/);
});

test('large campaign galleries allow 160 captioned images and reject overflow and invalid indexes', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    project.galleryImages = Array(160).fill('../assets/placeholder.svg');
    project.brandBook = {
        headline: 'Identity and company profile', introduction: 'A complete project.', masterIndex: 0,
        typeface: 'Fira Sans Display', captions: Array(160).fill('Original artwork'), palette: [],
        chapters: [{ title: 'All artwork', description: '', imageIndexes: Array.from({length: 160}, (_, i) => i), layout: 'wide' }],
    };
    assert.doesNotThrow(() => validateContent(content));
    project.galleryImages.push('../assets/placeholder.svg');
    assert.throws(() => validateContent(content), /galleryImages.*160/);
    project.galleryImages.pop();
    project.brandBook.captions.push('Overflow');
    assert.throws(() => validateContent(content), /captions.*160/);
    project.brandBook.captions.pop();
    project.brandBook.chapters[0].imageIndexes.push(160);
    assert.throws(() => validateContent(content), /chapter images.*160/);
    project.brandBook.chapters[0].imageIndexes = [160];
    assert.throws(() => validateContent(content), /reference a gallery image/);
});

test('campaign introductions can name their section without inventing a typeface, while identity defaults remain', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    project.galleryImages = Array(96).fill('../assets/placeholder.svg');
    project.brandBook = {
        headline: 'A year of social content', introduction: 'Campaigns, posts and stories.', masterIndex: 0,
        sectionTitle: 'The social calendar', captions: Array(96).fill('Original social artwork'),
        palette: [{name: 'Teal', colour: '#06363a'}],
        chapters: [{title: 'December', description: '', imageIndexes: [0,95], layout: 'grid', palette: true}],
    };
    assert.doesNotThrow(() => validateContent(content));
    const headings = [], nodes = [];
    const make = (tag, className, text) => {
        const node = {tag, text, children: [], style: {setProperty() {}}, classList: {add() {}}, append(...children) {this.children.push(...children)}, setAttribute() {}};
        nodes.push(node); return node;
    };
    const section = (id, title) => {headings.push(title); return make('section', '', title)};
    const artwork = src => make('img', '', src);
    renderBrandPresentation(project, {section, make, artwork});
    assert.equal(headings[0], 'The social calendar');
    assert(!nodes.some(node => node.text?.startsWith('Typeface:')));
    delete project.brandBook.sectionTitle;
    project.brandBook.typeface = 'Confirmed Typeface';
    headings.length = 0; nodes.length = 0;
    renderBrandPresentation(project, {section, make, artwork});
    assert.equal(headings[0], 'The identity');
    assert(nodes.some(node => node.text === 'Typeface: Confirmed Typeface'));
    project.brandBook.sectionTitle = 'x'.repeat(201);
    assert.throws(() => validateContent(content), /section title/);
    project.visible = false;
    assert(!publicContent(JSON.stringify(content)).categories.some(category => category.projects.some(item => item.id === project.id)));
});

test('magazines keep a local reader, aligned original pages and private dependent assets', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    const prefix = `assets/projects/${project.id}/`;
    project.galleryImages = [prefix + 'page-01.webp', prefix + 'page-02.webp'];
    project.magazine = {
        version: 1, edition: 'July 2026', direction: 'rtl', readerUrl: prefix + 'reader.html',
        introduction: 'Read the original layouts as facing pages or individual pages.',
        captions: ['Front cover', 'Product page'], thumbnails: [prefix + 'thumb-01.webp', prefix + 'thumb-02.webp'],
        sections: [{ page: 1, title: 'Cover' }, { page: 2, title: 'Products' }], assets: [prefix + 'reader.js'],
    };
    assert.doesNotThrow(() => validateContent(content));
    assert(!mediaReferences(publicContent(JSON.stringify(content))).has(prefix + 'reader.html'));
    project.placeholder = false;
    const references = mediaReferences(publicContent(JSON.stringify(content)));
    for (const name of ['reader.html', 'reader.js', 'thumb-01.webp', 'page-02.webp']) assert(references.has(prefix + name));
    project.visible = false;
    assert(!mediaReferences(publicContent(JSON.stringify(content))).has(prefix + 'thumb-01.webp'));
    project.visible = true;
    project.magazine.readerUrl = 'https://example.com/reader.html';
    assert.throws(() => validateContent(content), /local HTML reader/);
    project.magazine.readerUrl = prefix + 'reader.html';
    project.magazine.thumbnails.pop();
    assert.throws(() => validateContent(content), /every original page/);
    project.magazine.thumbnails.push(prefix + 'thumb-02.webp');
    project.magazine.sections[1].page = 3;
    assert.throws(() => validateContent(content), /original pages in reading order/);
    project.magazine.sections[1].page = 2;
    project.magazine.assets[0] = prefix + '../private.js';
    assert.throws(() => validateContent(content));
});

test('outdoor scenes validate references and remain protected with their owning project', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    project.galleryImages = ['assets/uploads/original.webp'];
    project.videos = [{ title: 'Digital screen', description: '', src: 'assets/uploads/screen.mp4' }];
    project.outdoorCampaigns = {
        version: 1, introduction: 'A campaign across print and motion.',
        scenes: Object.fromEntries(['billboard', 'flag', 'metro', 'wide', 'standard'].map(type => [type, `assets/uploads/${type}.png`])),
        campaigns: [{ id: 'summer-2025', title: 'Summer 2025', introduction: '', formats: [{
            title: 'Flags', description: '', tag: '100 × 200 cm', kind: 'static',
            artworks: [{ imageIndex: 0, sourceId: 'AOUT-002', title: 'Original artwork', printSize: '100 × 200 cm', scene: 'flag', dimensions: [1200, 2400] }],
        }] }],
        videos: [{ videoIndex: 0, sourceId: 'AOUT-030', scene: 'wide', dimensions: [1632, 384], locationAsNamedInFile: 'Supplied location' }],
    };
    assert.doesNotThrow(() => validateContent(content));
    assert(!mediaReferences(publicContent(JSON.stringify(content))).has('assets/uploads/flag.png'));
    project.placeholder = false;
    assert(mediaReferences(publicContent(JSON.stringify(content))).has('assets/uploads/flag.png'));
    project.visible = false;
    assert(!mediaReferences(publicContent(JSON.stringify(content))).has('assets/uploads/flag.png'));
    project.visible = true;
    project.outdoorCampaigns.scenes.flag = 'javascript:alert(1)';
    assert.throws(() => validateContent(content), /HTTP/);
    project.outdoorCampaigns.scenes.flag = 'assets/uploads/flag.png';
    const item = project.outdoorCampaigns.campaigns[0].formats[0].artworks[0];
    item.imageIndex = 5;
    assert.throws(() => validateContent(content), /gallery image/);
    item.imageIndex = 0;
    item.dimensions = [0, 2400];
    assert.throws(() => validateContent(content), /dimensions/);
    item.dimensions = [1200, 2400];
    project.outdoorCampaigns.videos[0].videoIndex = 2;
    assert.throws(() => validateContent(content), /project video/);
});

test('video collections validate media, protect private references and keep playback user-controlled', () => {
    const content = privateProjectFixture();
    const project = content.categories[0].projects[0];
    project.videos = [{ title: 'Opening story', description: 'Silent vertical animation.', src: '../assets/uploads/story.mp4', poster: '../assets/uploads/story.webp' }];
    assert.doesNotThrow(() => validateContent(content));
    assert(!mediaReferences(publicContent(JSON.stringify(content))).has('assets/uploads/story.mp4'));
    project.placeholder = false;
    const references = mediaReferences(publicContent(JSON.stringify(content)));
    assert(references.has('assets/uploads/story.mp4'));
    assert(references.has('assets/uploads/story.webp'));
    project.archived = true;
    assert(!mediaReferences(publicContent(JSON.stringify(content))).has('assets/uploads/story.webp'));
    project.archived = false;
    const video = project.videos[0];
    video.src = 'javascript:alert(1).mp4';
    assert.throws(() => validateContent(content), /HTTP/);
    video.src = '../assets/uploads/story.svg';
    assert.throws(() => validateContent(content), /MP4 or WebM/);
    video.src = '../assets/uploads/story.mp4';
    video.poster = '../assets/../private.webp';
    assert.throws(() => validateContent(content), /HTTP/);
    video.poster = '../assets/uploads/story.webp';
    project.videos = Array(13).fill(video);
    assert.throws(() => validateContent(content), /videos.*12/);
    project.videos = [video];
    const make = (tag, className, text = '') => ({tag, className, text, children: [], attributes: {}, append(...items) {this.children.push(...items);}, setAttribute(key, value) {this.attributes[key] = value;}});
    const panel = make('section', '');
    const section = (id, title) => {panel.id = id; panel.title = title; return panel;};
    assert.equal(renderProjectVideos(project, {section, make, asset: value => value.replace(/^\.\.\//, '')}), true);
    const player = panel.children[0].children[0].children[0];
    assert.equal(player.tag, 'video');
    assert.equal(player.src, 'assets/uploads/story.mp4');
    assert.equal(player.poster, 'assets/uploads/story.webp');
    assert.equal(player.controls, true);
    assert.equal(player.playsInline, true);
    assert.equal(player.preload, 'none');
    assert.equal(player.autoplay, undefined);
    assert.equal(player.attributes['aria-label'], 'Opening story');
    assert.equal(renderProjectVideos({}, {section: () => assert.fail('No empty motion section')}), false);
});

test('owner sign-in, drafts, publishing, private media, recovery and inbox delivery', async t => {
    const root = await mkdtemp(path.join(tmpdir(), 'galaxy-admin-test-'));
    await mkdir(path.join(root, 'portfolio/site/data'), { recursive: true });
    await mkdir(path.join(root, 'portfolio/admin'), { recursive: true });
    const file = path.join(root, 'portfolio/site/data/content.json');
    const seed = privateProjectFixture();
    await writeFile(file, JSON.stringify(seed));
    await mkdir(path.join(root, 'portfolio/site/portfolio'));
    await writeFile(path.join(root, 'portfolio/site/portfolio/category.html'), '<head><title>Category</title></head>');
    await writeFile(path.join(root, 'portfolio/site/project.html'), '<head><title>Project</title></head>');
    const homeTemplate = await readFile(new URL('../site/index.html', import.meta.url));
    await writeFile(path.join(root, 'portfolio/site/index.html'), homeTemplate);
    const contactTemplate = await readFile(new URL('../site/contact.html', import.meta.url));
    await writeFile(path.join(root, 'portfolio/site/contact.html'), contactTemplate);
    const delivered = [];
    let failDelivery = false;
    const password = 'test-owner-password';
    let server, origin;
    async function start() {
        server = createAdminServer(root, { password, deliverInquiry: async message => {
            if (failDelivery) throw Error('Unavailable');
            delivered.push(message);
        } });
        await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${server.address().port}`;
    }
    const close = () => new Promise(resolve => server.close(resolve));
    await start();
    t.after(async () => { if (server.listening) await close(); await rm(root, { recursive: true, force: true }); });
    const request = (route, opts) => fetch(origin + route, opts);
    const data = async route => (await request(route)).json();
    const login = password => request('/api/login', { method: 'POST', body: JSON.stringify({ password }) });
    assert.equal((await request('/api/content')).status, 401);
    assert.equal((await request('/data/content.json?preview=1')).status, 401);
    assert.equal((await login('wrong')).status, 401);
    const response = await login(password);
    const cookie = response.headers.get('set-cookie').split(';')[0];
    assert.match(response.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
    const { token } = await response.json();
    const call = (route, opts = {}) => request(route, { ...opts, headers: { Cookie: cookie, 'X-Admin-Token': token, ...opts.headers } });
    assert.equal((await call('/api/content', { headers: { Origin: 'https://other.example' } })).status, 403);
    assert.equal((await call('/admin/server.mjs')).status, 404);

    const initial = await data('/data/content.json');
    assert.deepEqual(initial.categories.map(c => c.id), original.categories.filter(c => c.visible).map(c => c.id));
    assert.ok(initial.categories.every(c => c.projects.length === 0), 'example projects stay private');
    const rawHome = await (await request('/')).text();
    const rawContact = await (await request('/contact.html')).text();
    assert.equal((rawHome.match(/<a class="fallback-planet"/g) || []).length, initial.categories.length);
    assert.equal((rawHome.match(/class="timeline-item(?: reverse)?"/g) || []).length, initial.timeline.length);
    assert.match(rawHome, /id="initial-site-content"/);
    assert.equal((rawHome.match(/property="og:title"/g) || []).length, 1);
    assert.equal((rawHome.match(/rel="canonical"/g) || []).length, 1);
    assert.match(rawHome, /jobTitle[^<]+Senior Graphic Designer/);
    const menu = html => [...html.match(/<nav\b(?=[^>]*aria-label="Main navigation")(?=[^>]*class="site-menu")[^>]*>([\s\S]*?)<\/nav>/)[1].matchAll(/>([^<>]+)<\/a>/g)].map(match => match[1]);
    assert.deepEqual(menu(rawHome), menu(rawContact));
    const footer = html => html.match(/<footer id="site-footer" class="shared-footer">([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer(rawHome));
    assert.equal(footer(rawHome), footer(rawContact));
    assert.match(footer(rawHome), /privacy\.html/);
    assert.match(footer(rawHome), /All rights reserved/);

    assert.equal(Object.hasOwn(initial.profile, 'phone'), false);
    const { content, revision } = await (await call('/api/content')).json();
    content.profile.tagline = 'SQLite test tagline';
    const project = content.categories[0].projects[0];
    project.title = 'Published test project';
    project.placeholder = false;
    content.categories.push({ ...content.categories[1], id: 'ai-visuals', category: 'ai-visuals', url: 'portfolio/category.html?id=ai-visuals', name: 'AI Visuals', projects: [] });
    project.extraCategories = [content.categories[1].id, 'ai-visuals'];
    const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    const uploaded = await (await call('/api/uploads', { method: 'POST', headers: { 'Content-Type': 'image/gif' }, body: gif })).json();
    project.image = '../' + uploaded.path;
    content.profile.photoUrl = uploaded.path;
    assert.equal((await request('/' + uploaded.path)).status, 404);
    assert.equal((await request('/assets//uploads/' + uploaded.path.split('/').pop())).status, 404);
    assert.equal((await call('/' + uploaded.path)).status, 200);
    const save = (rev, publish = false) => call('/api/content' + (publish ? '?publish=1' : ''), {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'If-Match': rev }, body: JSON.stringify(content),
    });
    const draft = await save(revision);
    assert.equal(draft.status, 200);
    const savedDraft = await draft.json();
    assert.equal((await save(revision, true)).status, 409);
    assert.equal((await data('/data/content.json')).profile.tagline, initial.profile.tagline);
    assert.equal((await (await call('/data/content.json?preview=1')).json()).profile.tagline, 'SQLite test tagline');
    assert.equal((await request('/project.html?id=' + project.id)).status, 404);
    content.settings.homeOrder = ['learning', 'projects', 'home'];
    content.settings.sections.learning = true;
    content.settings.sections.experience = false;
    content.learning = [
        { name: 'Visible learning topic', icon: '', progress: 5 },
        { name: 'Hidden learning topic', icon: '', progress: 10, visible: false },
    ];
    const published = await (await save(savedDraft.revision, true)).json();
    assert.equal(published.published, true);
    const reorderedHome = await (await request('/')).text();
    const layout = reorderedHome.match(/<!-- home-layout:start -->([\s\S]*?)<!-- home-layout:end -->/)[1];
    const sectionIds = Array.from(layout.matchAll(/<section[^>]*\sid="([a-z]+)"/g), match => match[1]);
    assert.deepEqual(sectionIds.slice(0, 3), ['learning', 'projects', 'home']);
    assert.match(layout, /<section hidden id="experience"/);
    assert.match(reorderedHome, /Visible learning topic/);
    assert.doesNotMatch(reorderedHome, /Hidden learning topic/);

    for (const route of ['/', '/index.html', '/contact.html']) {
        assert.match(await (await request(route)).text(), /data-profile-portrait alt="" src="[^"]+\/assets\/uploads\//);
    }

    const site = await data('/data/content.json');
    assert.ok(Number.isFinite(Date.parse(site.categories[0].projects[0].publishedAt)));
    assert.equal(site.profile.tagline, content.profile.tagline);
    assert.deepEqual(site.categories.filter(c => c.projects.length).map(c => c.projects.map(p => p.id)), [[project.id], [project.id], [project.id]]);
    assert.equal(site.categories.length, initial.categories.length + 1);
    assert.match(await (await request('/project.html?id=' + project.id)).text(), /Published test project/);
    assert.match(await (await request('/portfolio/category.html?id=ai-visuals')).text(), /AI Visuals/);
    const media = await request('/' + uploaded.path, { headers: { Range: 'bytes=0-4' } });
    assert.equal(media.status, 206);
    assert.deepEqual(Buffer.from(await media.arrayBuffer()), gif.subarray(0, 5));
    const backup = await (await call('/api/backups/' + savedDraft.backup)).json();
    assert.equal(backup.content.profile.tagline, initial.profile.tagline);
    assert.deepEqual(JSON.parse(await readFile(file)), seed);

    const inquiry = body => request('/api/inquiry', { method: 'POST', body: JSON.stringify(body) });
    const message = { name: 'Test', email: 'reply@example.test', type: 'job', message: 'Test inquiry' };
    assert.equal((await inquiry({ ...message, website: 'bot' })).status, 400);
    assert.equal((await inquiry(message)).status, 200);
    assert.equal((await request('/api/metric', { method: 'POST', body: 'contact_action' })).status, 202);
    await request('/api/metric', { method: 'POST', body: 'contact_action', headers: { DNT: '1' } });
    const metrics = await (await call('/api/metrics')).json();
    assert.deepEqual(Object.fromEntries(metrics.counts.map(row => [row.event, row.total])), { contact_action: 1, inquiry_delivered: 1 });
    assert.equal(delivered[0].subject, 'Job opportunity');
    failDelivery = true;
    assert.equal((await inquiry(message)).status, 502);
    assert.equal((await call('/api/logout', { method: 'POST' })).status, 200);
    assert.equal((await call('/api/content')).status, 401);

    await close();
    await start();
    assert.equal((await data('/data/content.json')).profile.tagline, 'SQLite test tagline');
    assert.deepEqual(Buffer.from(await (await request('/' + uploaded.path)).arrayBuffer()), gif);
    content.categories[0].projects[0].archived = true;
    content.profile.photoUrl = '';
    const relogin = await login(password);
    const auth = { Cookie: relogin.headers.get('set-cookie').split(';')[0], 'X-Admin-Token': (await relogin.json()).token };
    assert.equal((await request('/api/content?publish=1', { method: 'PUT', headers: { ...auth, 'If-Match': published.revision }, body: JSON.stringify(content) })).status, 200);
    assert.equal((await request('/' + uploaded.path)).status, 404);
    assert.equal((await request('/project.html?id=' + project.id)).status, 404);
});
