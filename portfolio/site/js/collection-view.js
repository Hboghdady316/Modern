import { saveCollectionState } from './project-sorting.js';

const viewIcons = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M9 5h12M9 12h12M9 19h12"/><path d="M3 5h1M3 12h1M3 19h1"/>',
};

export function bindCollectionView(container, { defaultView = 'grid', count } = {}) {
    const bar = document.createElement('div');
    bar.className = 'collection-display';
    const controls = document.createElement('div');
    controls.className = 'collection-view';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Project view');
    for (const [view, label] of [['grid', 'Grid view'], ['list', 'List view']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.view = view;
        button.setAttribute('aria-controls', container.id);
        button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${viewIcons[view]}</svg><span>${label}</span>`;
        button.addEventListener('click', () => setView(view, true));
        controls.append(button);
    }
    if (count) bar.append(count);
    bar.append(controls);
    container.before(bar);

    function setView(view, save = false) {
        container.dataset.view = view;
        for (const button of controls.querySelectorAll('button')) {
            button.setAttribute('aria-pressed', String(button.dataset.view === view));
        }
        if (save) saveCollectionState({ view: view === defaultView ? '' : view });
    }
    const selected = new URLSearchParams(location.search).get('view');
    setView(selected === 'grid' || selected === 'list' ? selected : defaultView);
}
