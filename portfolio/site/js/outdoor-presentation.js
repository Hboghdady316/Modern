// Installed-format presentations retain the approved original artwork and motion.
export function renderOutdoorPresentation(project, { section, make, artwork, asset }) {
    const data = project.outdoorCampaigns;
    if (!data?.campaigns?.length) return false;
    document.body.classList.add('outdoor-project');
    const players = [];
    const sceneSources = Object.fromEntries(Object.entries(data.scenes).map(([key, value]) => [key, asset(value)]));
    const picture = item => artwork(project.galleryImages[item.imageIndex], project.brandBook?.captions?.[item.imageIndex] || item.title);
    function staticMockup(item) {
        const figure = make('figure', 'static-card');
        figure.id = item.sourceId.toLowerCase();
        const button = picture(item);
        button.classList.add('static-stage', item.scene);
        button.style.setProperty('--art-ratio', `${item.dimensions[0]}/${item.dimensions[1]}`);
        const image = button.querySelector('img');
        image.classList.add('static-art');
        [image.width, image.height] = item.dimensions;
        const environment = make('img', 'static-scene');
        environment.src = sceneSources[item.scene];
        environment.alt = '';
        environment.loading = 'lazy';
        environment.width = 1672; environment.height = 941;
        button.prepend(environment);
        const caption = make('figcaption', '');
        const heading = make('strong', '', item.title); heading.dir = 'auto';
        caption.append(heading, make('span', '', item.printSize));
        const tools = make('div', 'static-tools');
        const toggle = make('button', 'static-mode', 'Artwork only');
        toggle.type = 'button'; toggle.setAttribute('aria-pressed', 'false');
        toggle.addEventListener('click', () => {
            const flat = button.classList.toggle('flat');
            toggle.textContent = flat ? 'Show mockup' : 'Artwork only';
            toggle.setAttribute('aria-pressed', String(flat));
        });
        const zoom = make('button', '', 'Enlarge original ↗');
        zoom.type = 'button'; zoom.addEventListener('click', () => button.click());
        tools.append(toggle, zoom);
        figure.append(button, caption, tools);
        return figure;
    }
function createPlayer(item, index) {
  const card = make('article', 'motion-card');
  card.id = item.sourceId.toLowerCase();
  const header = make('div', 'motion-heading');
  const copy = make('div');
  copy.append(make('h4', '', item.title), make('p', '', `${item.locationAsNamedInFile} · ${item.dimensions.join(' × ')} px · 10 seconds`));
  header.append(copy, make('span', 'motion-index', String(index + 1).padStart(2, '0')));
  const stage = make('div', `screen-stage${item.scene === 'standard' ? ' standard' : ''}`);
  stage.style.setProperty('--art-ratio', `${item.dimensions[0]}/${item.dimensions[1]}`);
  const background = make('img', 'scene');
  background.src = sceneSources[item.scene];
  background.alt = 'Concept visualization of a digital advertising screen on a building facade';
  background.loading = 'lazy';
  background.width = 1672;
  background.height = 941;
  const video = make('video', 'screen-video');
  video.src = item.src;
  video.poster = item.poster;
  video.playsInline = true;
  video.preload = 'none';
  video.setAttribute('aria-label', `${item.title} — original animation`);
  stage.append(background, video);
  const controls = make('div', 'motion-controls');
  const play = make('button', 'play', 'Play animation');
  const replay = make('button', '', 'Replay');
  const toggle = make('button', 'mode-toggle', 'Artwork only');
  const fullscreen = make('button', '', 'Full screen');
  const original = make('a', '', 'Original MP4 ↓');
  original.href = item.src;
  original.download = item.originalName;
  const time = make('span', 'time', '00:00 / 00:10');
  controls.append(play, replay, toggle, fullscreen, original, time);
  for (const button of controls.querySelectorAll('button')) button.type = 'button';
  toggle.setAttribute('aria-pressed', 'false');
  const timeline = make('input', 'outdoor-seek');
  Object.assign(timeline, { type: 'range', min: '0', max: '10', step: '0.05', value: '0' });
  timeline.setAttribute('aria-label', `Seek ${item.title}`);
  const status = make('p', 'player-status', 'Concept environment · Original animation ready to play');
  status.setAttribute('role', 'status');
  const start = async () => {
    try {
      if (video.ended) video.currentTime = 0;
      await video.play();
    } catch {
      status.textContent = 'Playback could not start. Try Artwork only or open the original MP4.';
    }
  };
  play.addEventListener('click', () => video.paused ? start() : video.pause());
  replay.addEventListener('click', () => { video.currentTime = 0; start(); });
  video.addEventListener('play', () => {
    for (const other of players) if (other !== video) other.pause();
    play.textContent = 'Pause';
    status.textContent = 'Playing the original animation';
  });
  video.addEventListener('pause', () => { play.textContent = video.ended ? 'Play again' : 'Play animation'; });
  video.addEventListener('ended', () => { play.textContent = 'Play again'; status.textContent = 'Animation complete · Replay to watch again'; });
  video.addEventListener('error', () => { status.textContent = 'Video unavailable. Use the original MP4 link or reload the draft.'; });
  const fmt = seconds => `00:${String(Math.floor(seconds || 0)).padStart(2, '0')}`;
  video.addEventListener('timeupdate', () => {
    timeline.value = String(video.currentTime);
    time.textContent = `${fmt(video.currentTime)} / ${fmt(video.duration || 10)}`;
  });
  timeline.addEventListener('input', () => {
    const seek = () => { video.currentTime = Number(timeline.value); };
    if (video.readyState) seek();
    else { video.addEventListener('loadedmetadata', seek, { once: true }); video.load(); }
  });
  toggle.addEventListener('click', () => {
    const flat = stage.classList.toggle('flat');
    toggle.textContent = flat ? 'Show mockup' : 'Artwork only';
    toggle.setAttribute('aria-pressed', String(flat));
    video.controls = flat;
  });
  fullscreen.addEventListener('click', async () => {
    try {
      if (stage.requestFullscreen) { await stage.requestFullscreen(); video.controls = true; }
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else { stage.classList.add('flat'); video.controls = true; toggle.textContent = 'Show mockup'; toggle.setAttribute('aria-pressed', 'true'); }
    } catch { status.textContent = 'Full screen unavailable. Use Artwork only to inspect the original.'; }
  });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) video.controls = stage.classList.contains('flat'); });
  players.push(video);
  card.append(header, stage, controls, timeline, status);
  return card;
}

    const intro = section('project-outdoor', 'Everyday spaces. A bigger presence.');
    intro.classList.add('outdoor-presentation', 'outdoor-intro');
    intro.append(make('p', 'outdoor-copy', data.introduction), make('p', 'outdoor-note', 'Concept installation environments present the supplied artwork at its original proportions. The ticket-window photograph is shown as supplied.'));
    for (const [position, campaign] of data.campaigns.entries()) {
        const panel = section(campaign.id, campaign.title);
        panel.classList.add('outdoor-presentation', 'outdoor-campaign', position ? 'outdoor-anniversary' : 'outdoor-summer');
        panel.append(make('p', 'outdoor-campaign-intro', campaign.introduction));
        for (const group of campaign.formats) {
            const format = make('section', 'outdoor-format');
            const heading = make('div', 'outdoor-format-heading');
            const copy = make('div', '');
            copy.append(make('p', 'outdoor-eyebrow', group.tag), make('h3', '', group.title), make('p', 'outdoor-copy', group.description));
            heading.append(copy); format.append(heading);
            if (group.kind === 'photo') {
                const figure = make('figure', 'original-photo');
                figure.append(picture(group.artworks[0]), make('figcaption', '', 'Aman × Fresh / Ticket Window Branding — original photograph, unchanged.'));
                format.append(figure);
            } else if (group.kind === 'motion') {
                format.id = 'digital-screens';
                const grid = make('div', 'motion-grid');
                data.videos.forEach((item, index) => {
                    const video = project.videos[item.videoIndex];
                    grid.append(createPlayer({ ...video, ...item, src: asset(video.src), poster: asset(video.poster), originalName: video.src.split('/').pop() }, index));
                });
                format.append(grid);
            } else {
                const grid = make('div', 'static-grid' + (group.artworks.length === 1 ? ' one' : ''));
                group.artworks.forEach(item => grid.append(staticMockup(item)));
                format.append(grid);
            }
            panel.append(format);
        }
    }
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) if (!entry.isIntersecting) entry.target.pause();
    });
    players.forEach(video => observer.observe(video));
    document.addEventListener('visibilitychange', () => { if (document.hidden) players.forEach(video => video.pause()); });
    return true;
}
