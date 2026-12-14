// Present a supplied brand book as chapters, retaining the original artwork.
export function renderBrandPresentation(project, { section, make, artwork }) {
    const book = project.brandBook;
    if (!book?.chapters?.length) return false;
    const decorate = panel => {
        panel.classList.add('flavour-story', 'brand-story');
        for (const key of ['background', 'text', 'heading', 'copy', 'border']) {
            const value = book.theme?.[key];
            if (/^#[0-9a-f]{6}$/i.test(value || '')) panel.style.setProperty(`--brand-${key}`, value);
        }
        panel.style.setProperty('--brand-palette-count', Math.max(1, Math.min(8, book.palette.length)));
    };
    const picture = index => artwork(project.galleryImages[index], `${project.client || project.title} / ${book.captions[index]}`);
    const introduction = section('project-brand', book.sectionTitle?.trim() || 'The identity');
    decorate(introduction);
    const intro = make('div', 'flavour-intro');
    const copy = make('div', 'flavour-intro-copy');
    copy.append(make('p', 'flavour-eyebrow', project.client), make('h3', '', book.headline), make('p', '', book.introduction));
    intro.append(copy, picture(book.masterIndex));
    introduction.append(intro);
    book.chapters.forEach((chapter, position) => {
        const panel = section(position === 0 ? 'project-gallery' : `project-brand-${position}`, chapter.title);
        decorate(panel);
        if (chapter.description) panel.append(make('p', 'flavour-copy', chapter.description));
        if (chapter.palette) {
            const colours = make('ul', 'brand-palette');
            colours.setAttribute('aria-label', 'Brand colour palette');
            for (const colour of book.palette) {
                const item = make('li', '');
                const swatch = make('span', 'brand-swatch');
                swatch.style.backgroundColor = colour.colour;
                item.append(swatch, make('strong', '', colour.name), make('span', '', colour.colour.toUpperCase()));
                colours.append(item);
            }
            panel.append(colours);
            if (book.typeface?.trim()) panel.append(make('p', 'flavour-copy', `Typeface: ${book.typeface}`));
        }
        const grid = make('div', `brand-artwork-grid brand-layout-${chapter.layout}`);
        for (const index of chapter.imageIndexes) {
            const figure = make('figure', 'flavour-family-item');
            figure.append(picture(index), make('figcaption', '', book.captions[index]));
            grid.append(figure);
        }
        panel.append(grid);
    });
    return true;
}
