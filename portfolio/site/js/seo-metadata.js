export const siteOrigin = 'https://hboghdady.com';
export const professionalRole = 'Senior Graphic Designer & AI Creative Specialist';
const socialImage = siteOrigin + '/assets/social/haitham-boghdady-og-square-v2-2026-12-19.jpg';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const seoSelector = 'title,link[rel="canonical"],meta[name="description"],meta[name="keywords"],meta[name="author"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],#portfolio-structured-data';

export function publicProjects(content) {
    return [...new Map(content.categories.filter(c => c.visible !== false)
        .flatMap(c => c.projects.filter(p => p.visible !== false && !p.archived && !p.placeholder))
        .map(p => [p.id, p])).values()];
}

export function pageMetadata(content, address, { notFound = false } = {}) {
    const url = new URL(address, siteOrigin);
    const pathname = url.pathname === '/index.html' ? '/' : url.pathname;
    const name = content.profile.name;
    const role = content.profile.role || professionalRole;
    const identity = `${name} | ${role}`;
    const projectId = pathname === '/project.html' ? url.searchParams.get('id')
        : pathname.match(/^\/projects\/([a-z0-9-]+)\.html$/)?.[1];
    const project = publicProjects(content).find(p => p.id === projectId);
    const category = content.categories.find(c => c.visible !== false && (pathname === '/portfolio/category.html'
        ? c.id === url.searchParams.get('id') : '/' + c.url === pathname));
    const ordinary = {
        '/': ['', `Resume & Portfolio of ${name} — ${role}.`],
        '/work.html': ['Work', `Selected design projects by ${name}, ${role}: branding, social media, outdoor, print, editorial and motion.`],
        '/services.html': ['Services', `Creative services from ${name}, ${role}, for brand identities, campaigns, print and motion.`],
        '/contact.html': ['Contact', `Contact ${name}, ${role}, about a design project, job opportunity or creative collaboration.`],
        '/privacy.html': ['Privacy', `How the portfolio of ${name}, ${role}, handles inquiries and website data.`],
        '/project.html': ['Design Project', `Explore the design portfolio of ${name}, ${role}.`],
        '/portfolio/category.html': ['Design Collections', `Explore design collections by ${name}, ${role}.`],
        '/assets/projects/aman-products-magazine/reader.html': ['Aman Products Magazine', `Read the Aman product magazine designed by ${name}, ${role}.`],
    };
    let [label, description] = ordinary[pathname] || ['Page not found', `This page is unavailable. Explore the portfolio of ${name}, ${role}.`];
    let canonical = siteOrigin + pathname;
    let indexable = Boolean(ordinary[pathname]) && !['/project.html','/portfolio/category.html'].includes(pathname) && !pathname.endsWith('/reader.html');
    if (project) {
        label = project.title;
        description = `${project.title}. Design portfolio of ${name}, ${role}.`;
        canonical = `${siteOrigin}/projects/${project.id}.html`;
        indexable = true;
    } else if (category) {
        label = category.name;
        description = `${category.name} design portfolio by ${name}, ${role}.`;
        canonical = new URL(category.url, siteOrigin + '/').href;
        indexable = true;
    }
    if (notFound || pathname === '/404.html') {
        label = 'Page not found';
        description = `This page is unavailable. Explore the portfolio of ${name}, ${role}.`;
        indexable = false;
    }
    const title = label ? `${label} | ${identity}` : identity;
    const preview = url.searchParams.get('preview') === '1';
    const robots = preview ? 'noindex,nofollow' : indexable ? 'index,follow' : 'noindex,follow';
    const personId = siteOrigin + '/#person';
    const structured = {
        '@context': 'https://schema.org',
        '@graph': [
            { '@type':'Person', '@id':personId, name, jobTitle:role, url:siteOrigin+'/', image:socialImage,
                sameAs:content.profile.socials.filter(s => s.url).map(s => s.url) },
            { '@type':'WebSite', '@id':siteOrigin+'/#website', url:siteOrigin+'/', name:`${name} — Design Portfolio`, publisher:{'@id':personId} },
            { '@type':'WebPage', '@id':canonical+'#webpage', url:canonical, name:title, description,
                isPartOf:{'@id':siteOrigin+'/#website'}, about:{'@id':personId} },
        ],
    };
    return { title, description, canonical, robots, name, role, image:socialImage,
        imageAlt:`HB logo of ${name}, ${role}, on a dark square background.`, structured };
}

export function metadataMarkup(meta) {
    const tag = (kind, key, value) => `<meta ${kind}="${key}" content="${esc(value)}">`;
    return [
        '<!-- portfolio-seo:start -->', `<title>${esc(meta.title)}</title>`,
        tag('name','description',meta.description), tag('name','author',meta.name),
        tag('name','keywords',`${meta.name}, ${meta.role}, graphic design, brand identity, social media design, motion graphics, AI creative`),
        tag('name','robots',meta.robots), `<link rel="canonical" href="${esc(meta.canonical)}">`,
        ...Object.entries({type:'website',site_name:meta.name,locale:'en_US',title:meta.title,description:meta.description,url:meta.canonical,
            image:meta.image,'image:secure_url':meta.image,'image:type':'image/jpeg','image:width':'1200','image:height':'1200','image:alt':meta.imageAlt})
            .map(([key,value]) => tag('property','og:'+key,value)),
        ...Object.entries({card:'summary',title:meta.title,description:meta.description,image:meta.image,'image:alt':meta.imageAlt})
            .map(([key,value]) => tag('name','twitter:'+key,value)),
        `<script type="application/ld+json" id="portfolio-structured-data">${JSON.stringify(meta.structured).replace(/</g,'\\u003c')}</script>`,
        '<!-- portfolio-seo:end -->',
    ].join('\n');
}

export function replacePageMetadata(html, meta) {
    let clean = html.replace(/<!-- portfolio-seo:start -->[\s\S]*?<!-- portfolio-seo:end -->\s*/g,'')
        .replace(/<title\b[^>]*>[\s\S]*?<\/title>\s*/gi,'')
        .replace(/<meta\b(?=[^>]*(?:name="(?:description|keywords|author|robots|twitter:[^"]+)"|property="og:[^"]+"))[^>]*>\s*/gi,'')
        .replace(/<link\b(?=[^>]*rel="canonical")[^>]*>\s*/gi,'')
        .replace(/<script\b(?=[^>]*id="portfolio-structured-data")[^>]*>[\s\S]*?<\/script>\s*/gi,'');
    return clean.replace('</head>', () => metadataMarkup(meta) + '\n</head>');
}

export function applyPageMetadata(content, address = location.href) {
    const meta = pageMetadata(content, address);
    document.head.querySelectorAll(seoSelector).forEach(node => node.remove());
    const template = document.createElement('template');
    template.innerHTML = metadataMarkup(meta);
    document.head.append(template.content);
}
