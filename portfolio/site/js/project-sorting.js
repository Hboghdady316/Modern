export const sortOptions = [
    ['featured', 'Featured'],
    ['newest', 'Newest first'],
    ['oldest', 'Oldest first'],
    ['name-asc', 'Name: A to Z'],
    ['name-desc', 'Name: Z to A'],
];

export const validSort = value => sortOptions.some(([id]) => id === value) ? value : 'featured';
const names = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

export function dateBounds(value) {
    const text = String(value ?? '').trim();
    const range = /^(\d{4})\s*[–-]\s*(\d{4})$/.exec(text);
    if (range) {
        const start = dateBounds(range[1]), end = dateBounds(range[2]);
        return start && end && start[0] <= end[0] ? [start[0], end[1]] : null;
    }
    const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(text);
    if (!match || +match[1] < 1000) return null;
    const year = +match[1], month = +(match[2] || 1), day = +(match[3] || 1);
    const start = Date.UTC(year, month - 1, day), date = new Date(start);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
    const end = match[3] ? start : match[2] ? Date.UTC(year, month, 1) - 1 : Date.UTC(year + 1, 0, 1) - 1;
    return [start, end];
}

export function sortProjects(projects, order = 'featured') {
    order = validSort(order);
    return [...projects].sort((a, b) => {
        if (order.startsWith('name-')) return names.compare(a.title || '', b.title || '') * (order === 'name-desc' ? -1 : 1);
        if (order === 'newest' || order === 'oldest') {
            const first = dateBounds(a.projectDate) || dateBounds(a.year);
            const second = dateBounds(b.projectDate) || dateBounds(b.year);
            if (!first || !second) return first ? -1 : second ? 1 : 0;
            return order === 'newest' ? second[1] - first[1] : first[0] - second[0];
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
        if (!value || key === 'sort' && value === 'featured' || key === 'type' && value === 'all') url.searchParams.delete(key);
        else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, '', url);
}
