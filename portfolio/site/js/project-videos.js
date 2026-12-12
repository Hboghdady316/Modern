// Native, user-controlled players for projects with several motion deliverables.
export function renderProjectVideos(project, { section, make, asset }) {
    if (!project.videos?.length) return false;
    const panel = section('project-motion', 'Social media in motion');
    if (project.brandBook) {
        panel.classList.add('flavour-story', 'brand-story');
        for (const key of ['background', 'text', 'heading', 'copy', 'border']) {
            const value = project.brandBook.theme?.[key];
            if (/^#[0-9a-f]{6}$/i.test(value || '')) panel.style.setProperty(`--brand-${key}`, value);
        }
    }
    const grid = make('div', 'project-video-grid');
    for (const [index, item] of project.videos.entries()) {
        const figure = make('figure', 'project-video-item');
        const video = make('video', 'project-motion-video');
        video.controls = true;
        video.playsInline = true;
        video.preload = 'none';
        video.src = asset(item.src);
        if (item.poster) video.poster = asset(item.poster);
        video.setAttribute('aria-label', item.title);
        const caption = make('figcaption', '');
        const title = make('h3', '', item.title);
        title.id = `project-video-${index}-title`;
        figure.setAttribute('aria-labelledby', title.id);
        caption.append(title);
        if (item.description) caption.append(make('p', 'flavour-copy', item.description));
        figure.append(video, caption);
        grid.append(figure);
    }
    panel.append(grid);
    return true;
}
