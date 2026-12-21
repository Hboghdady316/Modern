import './site-header.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const storageKey = 'portfolio-project-transition';
let clickedProject;
let namedElements = [];
let sharedGeneration = 0;
root.classList.add('page-motion-entry');

function clearSharedElements() {
    sharedGeneration++;
    root.removeAttribute('data-shared-cover');
    for (const element of namedElements) element.style.removeProperty('view-transition-name');
    namedElements = [];
}
function projectId(url) {
    return url?.pathname.endsWith('/project.html') ? url.searchParams.get('id') : url?.pathname.match(/\/projects\/([a-z0-9-]+)\.html$/)?.[1] || null;
}
function collectionPage(url) {
    const base = new URL('../', import.meta.url);
    return url && url.origin === location.origin && (url.pathname === base.pathname || /\/(index|work)\.html$/.test(url.pathname) || url.pathname.includes('/portfolio/'));
}
function sharedProject(from, to, activation) {
    const traversingBack = activation?.navigationType === 'traverse' && activation.entry?.index < activation.from?.index;
    if (traversingBack && projectId(from) && projectId(to)) return projectId(from);
    if (projectId(to) && (projectId(from) || collectionPage(from))) return projectId(to);
    return projectId(from) && collectionPage(to) ? projectId(from) : null;
}
function candidateFor(id) {
    const matches = [...document.querySelectorAll('[data-transition-project]')].filter(element => element.dataset.transitionProject === id);
    if (clickedProject?.dataset.transitionProject === id && clickedProject.isConnected) return clickedProject;
    return matches.find(element => {
        const bounds = element.getBoundingClientRect();
        return bounds.width && bounds.height && bounds.bottom > 0 && bounds.top < innerHeight;
    }) || matches[0];
}
function shareProject(id, returning = false) {
    if (!id) return;
    const candidate = candidateFor(id);
    if (!candidate) return;
    if (returning) {
        const bounds = candidate.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= innerHeight)
            candidate.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    for (const [selector, name] of [['[data-transition-image]', 'project-cover'], ['[data-transition-title]', 'project-heading']]) {
        const element = candidate.querySelector(selector);
        if (!element) continue;
        const bounds = element.getBoundingClientRect();
        if (!bounds.width || !bounds.height) continue;
        if (element instanceof HTMLImageElement && !element.getAttribute('src')) continue;
        element.style.viewTransitionName = name;
        if (name === 'project-cover') root.setAttribute('data-shared-cover', '');
        namedElements.push(element);
    }
}
function readPending(remove = true) {
    try {
        const pending = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
        if (remove) sessionStorage.removeItem(storageKey);
        return pending?.to === location.href && Date.now() - pending.time < 15000 ? pending : null;
    } catch { return null; }
}
function finish(transition) {
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch(() => {});
    const generation = sharedGeneration;
    const cleanup = () => { if (generation === sharedGeneration) clearSharedElements(); };
    transition.finished.then(cleanup, cleanup);
}
document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin) return;
    clickedProject = link.closest('[data-transition-project]');
}, true);
window.addEventListener('pageswap', event => {
    clearSharedElements();
    if (!event.viewTransition) return;
    if (reduceMotion.matches) { event.viewTransition.skipTransition(); finish(event.viewTransition); return; }
    const from = new URL(location.href);
    const next = event.activation?.entry?.url;
    if (!next) return;
    const to = new URL(next);
    const id = sharedProject(from, to, event.activation);
    shareProject(id);
    try { sessionStorage.setItem(storageKey, JSON.stringify({ id, from: from.href, to: to.href, time: Date.now() })); } catch {}
    clickedProject = null;
    finish(event.viewTransition);
});
window.addEventListener('pagereveal', event => {
    clearSharedElements();
    clickedProject = null;
    root.toggleAttribute('data-native-transition', Boolean(event.viewTransition));
    const pending = readPending();
    if (!event.viewTransition) return;
    if (reduceMotion.matches) { event.viewTransition.skipTransition(); finish(event.viewTransition); return; }
    const previous = window.navigation?.activation?.from?.url || pending?.from;
    const from = previous ? new URL(previous) : null;
    const to = new URL(location.href);
    const id = pending?.id || sharedProject(from, to, window.navigation?.activation);
    shareProject(id, Boolean(id && id !== projectId(to)));
    finish(event.viewTransition);
});

