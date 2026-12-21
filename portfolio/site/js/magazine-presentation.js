// The reading canvas stays isolated from the portfolio's layout and transitions.
export function renderMagazinePresentation(project, { section, make, artwork, asset, actions, previewLink }) {
    const magazine = project.magazine;
    if (!magazine) return false;
    document.body.classList.add('magazine-project');
    const panel = section('project-magazine', 'Read the magazine');
    const heading = make('div', 'magazine-heading');
    heading.append(make('p', 'magazine-edition', `${magazine.edition} / ${project.galleryImages.length} pages / Right to left`),
        make('p', 'magazine-introduction', magazine.introduction));
    const frame = make('iframe', 'magazine-reader');
    frame.name = `${project.id}-reader`;
    const readerUrl = previewLink(asset(magazine.readerUrl));
    frame.src = readerUrl;
    frame.title = `${project.title} — interactive ${project.galleryImages.length}-page magazine`;
    frame.loading = 'lazy';
    frame.allow = 'fullscreen';
    frame.setAttribute('allowfullscreen', '');
    const direct = make('a', 'project-action', 'Open the reader on its own');
    direct.href = readerUrl;
    const readAction = make('a', 'project-action project-action-primary', 'Read the magazine');
    readAction.href = location.pathname + location.search + '#project-magazine';
    actions.append(readAction);
    const chapters = make('nav', 'magazine-chapters');
    chapters.setAttribute('aria-label', 'Magazine chapters');
    for (const chapter of magazine.sections) {
        const link = make('a', '', chapter.title);
        link.href = `${readerUrl}#page=${chapter.page}`;
        link.target = frame.name;
        link.append(make('span', '', `P. ${String(chapter.page).padStart(2, '0')}`));
        link.addEventListener('click', () => {
            frame.loading = 'eager';
            frame.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        });
        chapters.append(link);
    }
    panel.append(heading, chapters, frame, direct);
    const originals = section('project-original-pages', 'The original pages');
    originals.append(make('p', 'magazine-introduction', 'Browse the complete layouts individually, or use the reader’s zoom and pan controls to inspect prices and product details.'));
    const disclosure = make('details', 'magazine-originals');
    disclosure.append(make('summary', '', `Browse all ${project.galleryImages.length} original pages`));
    const gallery = make('div', 'magazine-original-grid');
    project.galleryImages.forEach((src, index) => {
        const figure = make('figure', '');
        const label = magazine.captions[index];
        const button = artwork(src, label);
        const image = button.querySelector('img');
        image.width = 2480; image.height = 3508;
        figure.append(button, make('figcaption', '', label));
        gallery.append(figure);
    });
    disclosure.append(gallery);
    originals.append(disclosure);
    return true;
}
