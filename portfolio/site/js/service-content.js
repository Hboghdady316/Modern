import { escapeMarkup } from './public-markup.js';

// Previous content and exported backups can contain pipe-separated service entries.
export function serviceFields(entry) {
    if (typeof entry !== 'string') return entry;
    const [title = '', description = '', process = ''] = entry.split('|').map(value => value.trim());
    return { title, description, process };
}

export function renderServiceCards(entries = [], categories = [], { compact = false, preview = false } = {}) {
    return entries.map(serviceFields).filter(service => service.title.trim()).map((service, index) => {
        const category = categories.find(item => item.visible !== false && item.name === service.title);
        const href = category && /^portfolio\/[a-z0-9-]+\.html$/.test(category.url) ? category.url : 'work.html';
        const heading = compact ? 'h3' : 'h2';
        const link = href + (preview ? '?preview=1' : '');
        return `<article class="project-panel service-card">
            <span class="service-number" aria-hidden="true">${String(index + 1).padStart(2,'0')}</span>
            <${heading} class="font-sora">${escapeMarkup(service.title)}</${heading}>
            ${service.description ? `<p>${escapeMarkup(service.description)}</p>` : ''}
            ${!compact && service.process ? `<div class="service-process"><strong>How we’ll work</strong><p>${escapeMarkup(service.process)}</p></div>` : ''}
            ${compact ? '' : `<div class="project-actions"><a class="project-action" href="${escapeMarkup(link)}" aria-label="View ${escapeMarkup(service.title)} projects">View projects <span aria-hidden="true">↗</span></a></div>`}
        </article>`.replace(/[ \t]+$/gm,'');
    }).join('\n');
}

export function renderServicesPage(html, content, options = {}) {
    const introduction = content.profile.servicesIntroduction;
    let result = html.replace(/(<!-- services-list:start -->)[\s\S]*?(<!-- services-list:end -->)/,
        (_, start, end) => start + '\n' + renderServiceCards(content.profile.services, content.categories, options) + '\n' + end);
    if (introduction?.trim()) result = result.replace(/(<p\b[^>]*data-services-introduction[^>]*>)[\s\S]*?(<\/p>)/,
        (_, start, end) => start + escapeMarkup(introduction) + end);
    const hasServices = (content.profile.services || []).map(serviceFields).some(service => service.title.trim());
    return result.replace(/<p id="services-empty"(?: hidden)?>/,
        `<p id="services-empty"${hasServices ? ' hidden' : ''}>`);
}
