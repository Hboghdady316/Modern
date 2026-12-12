// Assemble the supplied gallery artwork into a responsive colour-system story.
export function renderFlavourPresentation(project, { section, make, artwork }) {
    const system = project.flavourSystem;
    if (!system?.variants?.length) return false;
    const source = index => project.galleryImages[index];
    const variants = system.variants;
    const introduction = section('project-brand', 'One identity, many flavours');
    introduction.classList.add('flavour-story');
    const intro = make('div', 'flavour-intro');
    const text = make('div', 'flavour-intro-copy');
    text.append(make('p', 'flavour-eyebrow', 'CREAMY DIP'), make('h3', '', system.headline), make('p', '', system.introduction));
    intro.append(text, artwork(source(system.masterIndex), 'Creamy Dip / master red logo'));
    introduction.append(intro);

    const family = section('project-gallery', 'The colour family');
    family.classList.add('flavour-story');
    family.append(make('p', 'flavour-copy', 'The lettering and dessert emblem stay recognisable across eight colour applications. Each palette connects the logo with its matching tub.'));
    const logos = make('div', 'flavour-logo-grid');
    for (const variant of variants) {
        const figure = make('figure', 'flavour-family-item');
        figure.append(artwork(source(variant.logoIndex), `Creamy Dip / ${variant.name} logo`), make('figcaption', '', variant.name));
        logos.append(figure);
    }
    family.append(logos);

    const applications = section('project-variants', 'From logo to tub');
    applications.classList.add('flavour-story');
    applications.append(make('p', 'flavour-copy', 'Colour carries the variation; the logo structure and oversized letter pattern connect the whole range.'));
    const boards = make('div', 'flavour-boards');
    for (let offset = 0; offset < variants.length; offset += 2) {
        const board = make('div', 'flavour-pair-board');
        for (const variant of variants.slice(offset, offset + 2)) {
            const item = make('article', 'flavour-variant');
            item.append(make('h3', '', variant.name));
            const swatches = make('ul', 'flavour-swatches');
            swatches.setAttribute('aria-label', variant.name + ' colour palette');
            for (const colour of variant.palette) {
                const swatch = make('li', 'flavour-swatch');
                swatch.style.backgroundColor = colour;
                swatch.setAttribute('aria-label', colour);
                swatches.append(swatch);
            }
            const images = make('div', 'flavour-variant-images');
            images.append(artwork(source(variant.logoIndex), `Creamy Dip / ${variant.name} logo`), artwork(source(variant.tubIndex), `Creamy Dip / ${variant.name} tub`));
            item.append(swatches, images);
            board.append(item);
        }
        boards.append(board);
    }
    applications.append(boards);

    const pattern = section('project-pattern', 'Lettering becomes a pattern');
    pattern.classList.add('flavour-story');
    pattern.append(make('p', 'flavour-copy', 'Enlarged letterforms wrap around the tub in tonal shades, extending the character of the wordmark into the packaging. Select the detail to see the full original mockup.'));
    const closeup = artwork(source(variants[0].tubIndex), 'Creamy Dip / oversized lettering pattern detail');
    closeup.classList.add('flavour-pattern-detail');
    pattern.append(closeup);

    const range = section('project-range', 'The complete range');
    range.classList.add('flavour-story');
    const tubs = make('div', 'flavour-range-grid');
    for (const variant of variants) {
        const figure = make('figure', 'flavour-family-item');
        figure.append(artwork(source(variant.tubIndex), `Creamy Dip / ${variant.name} tub`), make('figcaption', '', variant.name));
        tubs.append(figure);
    }
    range.append(tubs);
    return true;
}
