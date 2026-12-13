export const defaultSort = 'newest';

export const sortOptions = [
    ['newest', 'Newest first'],
    ['oldest', 'Oldest first'],
    ['featured', 'Featured'],
    ['name-asc', 'Name: A to Z'],
    ['name-desc', 'Name: Z to A'],
];

export const validSort = value => sortOptions.some(([id]) => id === value) ? value : defaultSort;
const names = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

const publicationTime = project => {
    const time = Date.parse(project.publishedAt || '');
    return Number.isFinite(time) ? time : null;
};

export function sortProjects(projects, order = defaultSort) {
    order = validSort(order);
    return [...projects].sort((a, b) => {
        if (order.startsWith('name-')) return names.compare(a.title || '', b.title || '') * (order === 'name-desc' ? -1 : 1);
        if (order === 'newest' || order === 'oldest') {
            const first = publicationTime(a), second = publicationTime(b);
            // A new draft/manual addition without a stamp still previews above
            // the existing catalogue; publication writes its permanent date.
            if (first === null) return second === null ? 0 : order === 'newest' ? -1 : 1;
            if (second === null) return order === 'newest' ? 1 : -1;
            return order === 'newest' ? second - first : first - second;
        }
        const rank = project => Number.isInteger(project.featuredOrder) && project.featuredOrder > 0 ? project.featuredOrder : Infinity;
        return rank(a) - rank(b) || 0;
    });
}

export function populateSort(select, value) {
    select.replaceChildren(...sortOptions.map(([id, label]) => {
        const option = document.createElement('option');
        option.value = id; option.textContent = label;
        return option;
    }));
    select.value = validSort(value);
}

// Keep collection choices in the URL so browser Back and reload restore them.
// Preserve unrelated parameters such as dynamic category IDs and draft preview.
export function saveCollectionState(values) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(values)) {
        if (!value || key === 'sort' && value === defaultSort || key === 'type' && value === 'all') url.searchParams.delete(key);
        else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, '', url);
}
