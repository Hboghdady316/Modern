import { styleSelects } from "./select-menu.js";
import { siteContent, isPreview, previewLink } from './site-content.js';
import { ordered, element, card } from './work-cards.js';
import { populateSort, sortProjects, saveCollectionState } from './project-sorting.js';
import { bindCollectionView } from './collection-view.js';

const page = document.body.dataset.portfolioPage;
if (isPreview) {
    for (const anchor of document.querySelectorAll('a[href]')) anchor.href = previewLink(anchor.getAttribute('href'));
}
if (page === 'work') {
    const filter = document.getElementById('work-filter'), grid = document.getElementById('work-grid');
    const sort = document.getElementById('project-sort'), search = document.getElementById('project-search');
    const params = new URLSearchParams(location.search);
    for (const category of siteContent.categories) {
        const option = element('option', category.name); option.value = category.id; filter.append(option);
    }
    filter.value = [...filter.options].some(option => option.value === params.get('category')) ? params.get('category') : '';
    search.value = params.get('q') || '';
    populateSort(sort, params.get('sort'));
    function render() {
        const query = search.value.trim().toLowerCase();
        const shown = sortProjects(ordered.filter(p => (!filter.value || p.groups.some(c => c.id === filter.value)) &&
            [p.title, p.description, p.platform, p.format, ...p.groups.map(c => c.name)].join(' ').toLowerCase().includes(query)), sort.value);
        grid.replaceChildren(...shown.map(card));
        document.getElementById('work-empty').hidden = shown.length > 0;
        document.getElementById('work-count').textContent = `${shown.length} ${shown.length === 1 ? 'project' : 'projects'}`;
        saveCollectionState({ category: filter.value, q: search.value, sort: sort.value });
    }
    const galaxy = document.getElementById('galaxy-link');
    galaxy.hidden = !siteContent.categories.some(category => category.visible !== false) || siteContent.settings.sections.projects === false;
    styleSelects();
    bindCollectionView(grid, { count: document.getElementById('work-count') });
    filter.addEventListener('change', render);
    sort.addEventListener('change', render);
    search.addEventListener('input', render);
    render();
}
