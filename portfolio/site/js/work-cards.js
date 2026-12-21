import { markProjectTransition } from './transition-elements.js';
import { siteContent, isPreview, previewLink } from './site-content.js';
import { sortProjects } from './project-sorting.js';

export const projects = new Map();
for (const category of siteContent.categories) {
    for (const project of category.projects) {
        if (!projects.has(project.id)) projects.set(project.id, { ...project, groups: [] });
        projects.get(project.id).groups.push(category);
    }
}
// Keep the curated order for equal dates while making every card list newest first.
const curated = sortProjects([...projects.values()], 'featured');
export const ordered = sortProjects(curated);
export const asset = (value = '') => value.replace(/^\.\.\//, '');
export function element(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
}
export function link(href, text) {
    const node = element('a', text);
    node.href = previewLink(href);
    return node;
}
export function imageFor(project) {
    const image = element('img');
    image.src = asset(project.image) || 'assets/placeholder.svg';
    image.onerror = () => { image.onerror = null; image.src = 'assets/placeholder.svg'; };
    image.alt = project.alt || project.title;
    image.loading = 'lazy';
    image.width = 600; image.height = 450;
    return image;
}
export function card(project) {
    const article = element('article');
    article.className = 'work-card';
    const a = link(isPreview ? `project.html?id=${encodeURIComponent(project.id)}` : `projects/${encodeURIComponent(project.id)}.html`, '');
    const image = imageFor(project), title = element('h2', project.title);
    markProjectTransition(article, project.id, image, title);
    a.append(image, title, element('p', project.groups.map(c => c.name).join(' · ')));
    article.append(a);
    return article;
}
