// Shared metadata stays inert until a matching project navigation is captured.
export function markProjectTransition(container, projectId, image, title) {
    container.dataset.transitionProject = projectId;
    if (image) image.dataset.transitionImage = '';
    if (title) title.dataset.transitionTitle = '';
}

export function navigateToSection(destination) {
    let target;
    try { target = destination.hash ? document.getElementById(decodeURIComponent(destination.hash.slice(1))) : document.getElementById('home') || document.body; }
    catch { return false; }
    if (!target || target.hidden) return false;
    const update = () => {
        const oldURL = location.href;
        if (oldURL !== destination.href) history.pushState(null, '', destination.href);
        if (destination.hash) target.scrollIntoView({ block: 'start', behavior: 'instant' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
        if (oldURL !== location.href) window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }));
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const transition = document.startViewTransition(update);
        transition.ready.catch(() => {});
        transition.updateCallbackDone.catch(() => {});
        transition.finished.catch(() => {});
    } else update();
    return true;
}
