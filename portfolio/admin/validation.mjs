import { homeSections } from '../site/js/home-layout.js';
const ids = ['social-media', 'logos-branding', 'outdoors', 'printings', 'magazines-catalogues', 'videos'];
const maxGalleryImages = 160;
function fail(message) { throw new Error(message); }
function string(value, label, max = 2000, required = false) {
    if (typeof value !== 'string' || value.length > max || (required && !value.trim()))
        fail(`${label} is required and must be at most ${max} characters.`);
    return value;
}
function bool(value, label) { if (typeof value !== 'boolean')
    fail(`${label} must be true or false.`); }
function list(value, label, max) { if (!Array.isArray(value) || value.length > max)
    fail(`${label} must contain at most ${max} entries.`); }
function url(value, label, kind = 'web') {
    string(value, label, 2000);
    if (!value)
        return;
    if (kind === 'image' && /^(\.\.\/)?assets\/[a-zA-Z0-9_./-]+$/.test(value) && !value.split('/').slice(value.startsWith('../') ? 1 : 0).includes('..'))
        return;
    if (kind === 'resume' && /^assets\/[a-zA-Z0-9_./-]+\.pdf$/.test(value) && !value.split('/').includes('..'))
        return;
    let parsed;
    try {
        parsed = new URL(value);
    }
    catch {
        fail(`${label} must be a valid HTTP(S) URL or supported asset path.`);
    }
    if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password)
        fail(`${label} must use HTTP(S), without embedded credentials.`);
}
function strings(value, label, max = 30) { list(value, label, max); value.forEach(v => string(v, label, 300)); }
export function validateContent(input) {
    // Reject special keys before copying or merging imported JSON.
    function inspect(value) { if (value && typeof value === 'object')
        for (const key of Object.keys(value)) {
            if (['__proto__', 'prototype', 'constructor'].includes(key))
                fail('Unsupported object key.');
            inspect(value[key]);
        } }
    inspect(input);
    if (!input || input.schemaVersion !== 1)
        fail('Unsupported content version.');
    const p = input.profile, s = input.settings;
    if (!p || !s || !s.sections)
        fail('Profile and site settings are required.');
    for (const key of ['name', 'role', 'location', 'email', 'phone', 'tagline', 'bio'])
        string(p[key], `Profile ${key}`, key === 'bio' ? 6000 : 300, ['name', 'email'].includes(key));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))
        fail('Enter a valid contact email.');
    for (const key of ['availability','aiApproach','siteTitle','siteDescription','servicesIntroduction'])
        if (p[key] !== undefined) string(p[key], key, 6000);
    if (p.services !== undefined) {
        list(p.services, 'Services', 30);
        p.services.forEach((service, index) => {
            const label = `Service ${index + 1}`;
            if (typeof service === 'string') { string(service, label, 300); return; }
            if (!service || typeof service !== 'object' || Array.isArray(service)) fail(`${label} is invalid.`);
            string(service.title, `${label} title`, 150, true);
            string(service.description, `${label} description`, 1000);
            string(service.process, `${label} process`, 1000);
        });
    }
    for (const key of ['qualifications','testimonials'])
        if (p[key] !== undefined) strings(p[key], key);
    for (const key of ['photoUrl','shareImage'])
        if (p[key] !== undefined) url(p[key], key, 'image');
    if (p.bookingUrl !== undefined) url(p.bookingUrl, 'Booking link');
    url(p.resumeUrl, 'Resume link', 'resume');
    list(p.socials, 'Social links', 12);
    p.socials.forEach(v => { string(v.name, 'Social name', 80, true); string(v.icon, 'Social icon', 20); url(v.url, 'Social link'); });
    if (!['ordered', 'random'].includes(s.defaultLayout))
        fail('Choose Ordered or Random.');
    string(s.galaxyTitle, 'Galaxy title', 150, true);
    string(s.galaxyDescription, 'Galaxy introduction', 2000);
    for (const key of ['home', 'about', 'projects', 'skills', 'contact'])
        bool(s.sections[key], `Section ${key}`);
    for (const id of ['experience', 'services', 'learning', 'featured'])
        if (s.sections[id] !== undefined) bool(s.sections[id], homeSections[id]);
    if (s.homeOrder !== undefined) {
        list(s.homeOrder, 'Homepage order', Object.keys(homeSections).length);
        if (new Set(s.homeOrder).size !== s.homeOrder.length || s.homeOrder.some(id => typeof id !== 'string' || !Object.hasOwn(homeSections, id)))
            fail('Homepage order must contain unique, known sections.');
    }
    list(input.categories, 'Categories', 12);
    const categories = new Set(input.categories.map(c => c.id));
    if (!categories.size || categories.size !== input.categories.length || [...categories].some(id => typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 64 || id === 'category'))
        fail('Keep at least one category. Category IDs must be unique lowercase slugs.');
    const projectIds = new Set();
    for (const c of input.categories) {
        string(c.name, 'Category name', 100, true);
        string(c.description, 'Category description', 6000);
        string(c.icon, 'Category icon', 20);
        bool(c.visible, 'Category visibility');
        if (!/^#[0-9a-f]{6}$/i.test(c.color))
            fail('Planet color must use a six-digit hex value.');
        if (c.category !== c.id || c.url !== (ids.includes(c.id) ? `portfolio/${c.id}.html` : `portfolio/category.html?id=${c.id}`))
            fail('Category destination cannot be changed.');
        if (!Array.isArray(c.position) || c.position.length !== 3 || c.position.some(n => typeof n !== 'number' || !Number.isFinite(n) || Math.abs(n) > 5))
            fail('Invalid planet position.');
        url(c.image, 'Category cover', 'image');
        strings(c.formats, 'Category formats');
        list(c.projects, 'Projects per category', 200);
        for (const project of c.projects) {
            string(project.id, 'Project ID', 100, true);
            if (!/^[a-z0-9_-]+$/i.test(project.id)) fail('Invalid project ID.');
            if (projectIds.has(project.id))
                fail('Project IDs must be unique across the portfolio.');
            projectIds.add(project.id);
            for (const key of ['title', 'platform', 'format', 'description'])
                string(project[key], `Project ${key}`, key === 'description' ? 6000 : 300, key === 'title');
            for (const key of ['client','year','industry','context','objective','audience','role','approach','outcomes','deliverables','credits','alt','caption','aiProcess','videoTitle'])
                if (project[key] !== undefined) string(project[key], key, 6000);
            if (project.archived !== undefined) bool(project.archived, 'Archived');
            if (project.publishedAt !== undefined && (typeof project.publishedAt !== 'string' || !Number.isFinite(Date.parse(project.publishedAt)) || new Date(project.publishedAt).toISOString() !== project.publishedAt)) fail('Project publication date must be a valid ISO timestamp.');
            if (project.projectDate !== undefined && project.projectDate !== '') {
                const value = project.projectDate;
                if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) fail('Project date must be a valid YYYY-MM-DD date.');
            }
            if (project.featuredOrder !== undefined && (!Number.isInteger(project.featuredOrder) || project.featuredOrder < 0 || project.featuredOrder > 10000)) fail('Invalid featured position.');
            if (project.extraCategories !== undefined) {
                list(project.extraCategories, 'Additional categories', 6);
                if (project.extraCategories.some(id => !categories.has(id))) fail('Additional category IDs: ' + [...categories].join(', '));
            }
            bool(project.placeholder, 'Placeholder status');
            bool(project.visible, 'Project visibility');
            if (project.videos !== undefined) {
                list(project.videos, 'Project videos', 12);
                for (const video of project.videos) {
                    if (!video || typeof video !== 'object' || Array.isArray(video)) fail('Invalid project video.');
                    string(video.title, 'Video title', 200, true);
                    string(video.description, 'Video description', 2000);
                    string(video.src, 'Video source', 2000, true);
                    url(video.src, 'Video source', 'image');
                    if (!/\.(mp4|webm)(?:[?#].*)?$/i.test(video.src)) fail('Project videos must use MP4 or WebM.');
                    if (video.poster !== undefined) url(video.poster, 'Video poster', 'image');
                }
            }
            for (const key of ['galleryImages','processImages']) {
                if (project[key] === undefined) continue;
                list(project[key], key, key === 'galleryImages' ? maxGalleryImages : 30);
                project[key].forEach(value => url(value, key, 'image'));
            }
            if (project.magazine !== undefined) {
                const magazine = project.magazine;
                if (!magazine || magazine.version !== 1 || magazine.direction !== 'rtl') fail('Invalid magazine presentation.');
                string(magazine.edition, 'Magazine edition', 100, true);
                string(magazine.introduction, 'Magazine introduction', 2000, true);
                const prefix = `assets/projects/${project.id}/`;
                if (magazine.readerUrl !== prefix + 'reader.html') fail('Magazine reader must be a local HTML reader owned by this project.');
                if (!project.galleryImages?.length) fail('Include original magazine pages.');
                strings(magazine.captions, 'Magazine captions', maxGalleryImages);
                list(magazine.thumbnails, 'Magazine thumbnails', maxGalleryImages);
                if (magazine.captions.length !== project.galleryImages.length || magazine.thumbnails.length !== project.galleryImages.length) fail('Provide one magazine caption and thumbnail for every original page.');
                magazine.thumbnails.forEach(value => { url(value, 'Magazine thumbnail', 'image'); if (!value.startsWith(prefix) || value.split('/').includes('..')) fail('Magazine thumbnails must be local to this project.'); });
                list(magazine.assets, 'Magazine reader assets', 12);
                magazine.assets.forEach(value => { url(value, 'Magazine reader asset', 'image'); if (!value.startsWith(prefix) || value.split('/').includes('..')) fail('Magazine reader assets must be local to this project.'); });
                list(magazine.sections, 'Magazine sections', 20);
                if (!magazine.sections.length) fail('Include magazine sections.');
                let previousPage = 0;
                for (const chapter of magazine.sections) {
                    string(chapter.title, 'Magazine section title', 200, true);
                    if (!Number.isInteger(chapter.page) || chapter.page <= previousPage || chapter.page > project.galleryImages.length) fail('Magazine sections must reference original pages in reading order.');
                    previousPage = chapter.page;
                }
            }
            if (project.outdoorCampaigns !== undefined) {
                const outdoor = project.outdoorCampaigns;
                if (!outdoor || outdoor.version !== 1 || !outdoor.scenes || typeof outdoor.scenes !== 'object') fail('Invalid outdoor presentation.');
                string(outdoor.introduction, 'Outdoor introduction', 2000, true);
                for (const key of ['billboard', 'flag', 'metro', 'wide', 'standard']) url(outdoor.scenes[key], 'Outdoor scene', 'image');
                if (Object.keys(outdoor.scenes).some(key => !['billboard', 'flag', 'metro', 'wide', 'standard'].includes(key))) fail('Invalid outdoor scene type.');
                const dimensions = value => {
                    if (!Array.isArray(value) || value.length !== 2 || value.some(n => !Number.isInteger(n) || n < 1 || n > 40000)) fail('Invalid outdoor artwork dimensions.');
                };
                list(outdoor.campaigns, 'Outdoor campaigns', 12);
                if (!outdoor.campaigns.length) fail('Include an outdoor campaign.');
                const anchors = new Set(['project-outdoor']);
                for (const campaign of outdoor.campaigns) {
                    if (typeof campaign.id !== 'string' || !/^[a-z][a-z0-9-]{0,80}$/.test(campaign.id) || anchors.has(campaign.id)) fail('Invalid outdoor campaign ID.');
                    anchors.add(campaign.id);
                    string(campaign.title, 'Outdoor campaign title', 200, true);
                    string(campaign.introduction, 'Outdoor campaign introduction', 2000);
                    list(campaign.formats, 'Outdoor formats', 12);
                    for (const format of campaign.formats) {
                        string(format.title, 'Outdoor format title', 200, true);
                        string(format.description, 'Outdoor format description', 2000);
                        string(format.tag, 'Outdoor format label', 100);
                        if (!['static', 'photo', 'motion'].includes(format.kind)) fail('Invalid outdoor format type.');
                        list(format.artworks, 'Outdoor artworks', maxGalleryImages);
                        for (const item of format.artworks) {
                            if (!Number.isInteger(item.imageIndex) || item.imageIndex < 0 || item.imageIndex >= (project.galleryImages?.length || 0)) fail('Outdoor artwork must reference a gallery image.');
                            if (!['billboard', 'flag', 'metro'].includes(item.scene)) fail('Invalid outdoor artwork scene.');
                            string(item.sourceId, 'Outdoor source ID', 100, true);
                            string(item.title, 'Outdoor artwork title', 300, true);
                            string(item.printSize, 'Outdoor print size', 100);
                            dimensions(item.dimensions);
                        }
                    }
                }
                list(outdoor.videos, 'Outdoor videos', 12);
                for (const item of outdoor.videos) {
                    if (!Number.isInteger(item.videoIndex) || item.videoIndex < 0 || item.videoIndex >= (project.videos?.length || 0)) fail('Outdoor video must reference a project video.');
                    if (!['wide', 'standard'].includes(item.scene)) fail('Invalid outdoor video scene.');
                    string(item.sourceId, 'Outdoor video ID', 100, true);
                    string(item.locationAsNamedInFile, 'Outdoor video location', 300);
                    dimensions(item.dimensions);
                }
            }
            if (project.brandBook !== undefined) {
                const book = project.brandBook;
                if (!book || typeof book !== 'object' || Array.isArray(book)) fail('Invalid brand presentation.');
                string(book.headline, 'Brand headline', 300, true);
                string(book.introduction, 'Brand introduction', 2000, true);
                if (book.typeface !== undefined) string(book.typeface, 'Brand typeface', 200);
                if (book.sectionTitle !== undefined) string(book.sectionTitle, 'Presentation section title', 200);
                if (book.theme !== undefined) {
                    if (!book.theme || typeof book.theme !== 'object' || Array.isArray(book.theme)) fail('Invalid brand theme.');
                    for (const [key, value] of Object.entries(book.theme)) {
                        if (!['background', 'text', 'heading', 'copy', 'border'].includes(key)) fail('Invalid brand theme colour.');
                        if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) fail('Brand theme colours must use six-digit hex values.');
                    }
                }
                const imageIndex = value => {
                    if (!Number.isInteger(value) || value < 0 || value >= (project.galleryImages?.length || 0)) fail('Brand artwork must reference a gallery image.');
                };
                imageIndex(book.masterIndex);
                strings(book.captions, 'Brand artwork captions', maxGalleryImages);
                if (book.captions.length !== project.galleryImages.length) fail('Provide a caption for every brand image.');
                list(book.palette, 'Brand palette', 8);
                for (const colour of book.palette) {
                    string(colour.name, 'Brand colour name', 100, true);
                    if (typeof colour.colour !== 'string' || !/^#[0-9a-f]{6}$/i.test(colour.colour)) fail('Brand colours must use six-digit hex values.');
                }
                list(book.chapters, 'Brand chapters', 16);
                if (!book.chapters.length) fail('Include at least one brand chapter.');
                for (const chapter of book.chapters) {
                    string(chapter.title, 'Brand chapter title', 200, true);
                    string(chapter.description, 'Brand chapter description', 2000);
                    if (!['grid', 'wide', 'logos'].includes(chapter.layout)) fail('Invalid brand chapter layout.');
                    if (chapter.palette !== undefined) bool(chapter.palette, 'Brand chapter palette');
                    list(chapter.imageIndexes, 'Brand chapter images', maxGalleryImages);
                    chapter.imageIndexes.forEach(imageIndex);
                }
            }
            if (project.captions !== undefined) url(project.captions, 'Video captions', 'image');
            if (project.flavourSystem !== undefined) {
                const system = project.flavourSystem;
                if (!system || typeof system !== 'object' || Array.isArray(system)) fail('Invalid flavour presentation.');
                string(system.headline, 'Flavour headline', 300, true);
                string(system.introduction, 'Flavour introduction', 2000, true);
                const imageIndex = value => {
                    if (!Number.isInteger(value) || value < 0 || value >= (project.galleryImages?.length || 0)) fail('Flavour artwork must reference a gallery image.');
                };
                imageIndex(system.masterIndex);
                list(system.variants, 'Flavour variants', 16);
                if (!system.variants.length) fail('Include at least one flavour variant.');
                for (const variant of system.variants) {
                    string(variant.name, 'Colour application name', 150, true);
                    imageIndex(variant.logoIndex);
                    imageIndex(variant.tubIndex);
                    list(variant.palette, 'Flavour palette', 8);
                    if (!variant.palette.length || variant.palette.some(colour => typeof colour !== 'string' || !/^#[0-9a-f]{6}$/i.test(colour))) fail('Palette colours must use six-digit hex values.');
                }
            }
            url(project.image, 'Project image', 'image');
            url(project.videoUrl, 'Video URL', 'image');
        }
    }
    list(input.timeline, 'Experience entries', 30);
    for (const item of input.timeline) {
        if (!['number', 'string'].includes(typeof item.id))
            fail('Experience ID is required.');
        for (const key of ['year', 'title', 'company', 'location', 'description'])
            string(item[key], `Experience ${key}`, key === 'description' ? 6000 : 300, ['year', 'title'].includes(key));
        strings(item.technologies, 'Experience tags');
        strings(item.achievements, 'Achievements');
    }
    input.skills ??= [];
    input.learning ??= [];
    s.showLearningWidget ??= true;
    s.learningNext ??= '';
    bool(s.showLearningWidget, 'showLearningWidget');
    string(s.learningNext, 'Next learning topic', 2000);
    list(input.skills, 'Skills', 30);
    for (const skill of input.skills) {
        for (const key of ['name', 'category', 'description'])
            string(skill[key], `Skill ${key}`, key === 'description' ? 2000 : 200, key === 'name');
        if (skill.level != null && (!Number.isFinite(skill.level) || skill.level < 0 || skill.level > 100))
            fail('Skill level must be between 0 and 100.');
        if (!/^#[0-9a-f]{6}$/i.test(skill.color))
            fail('Skill color must use a six-digit hex value.');
    }
    list(input.learning, 'Learning items', 30);
    for (const item of input.learning) {
        string(item.name, 'Learning topic', 200, true);
        if (item.visible !== undefined) bool(item.visible, 'Learning topic visibility');
        string(item.icon, 'Learning icon', 20);
        if (!Number.isFinite(item.progress) || item.progress < 0 || item.progress > 100)
            fail('Learning progress must be between 0 and 100.');
    }
    return input;
}
