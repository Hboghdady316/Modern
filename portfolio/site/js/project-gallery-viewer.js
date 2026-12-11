export function createProjectGalleryViewer(viewer) {
    const image = viewer.querySelector('#viewer-image');
    const position = viewer.querySelector('#viewer-position');
    const previous = viewer.querySelector('#viewer-previous');
    const next = viewer.querySelector('#viewer-next');
    const imageArea = viewer.querySelector('.project-viewer-image');
    const items = [];
    const prefetched = new Set();
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let request = 0;
    let animation;
    let outgoing;
    let outgoingAnimation;
    let pressedBackdrop = false;
    let swipe = null;

    function outsideFrame(event) {
        const bounds = viewer.getBoundingClientRect();
        return event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom;
    }
    viewer.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch' && !event.isPrimary) swipe = null;
        pressedBackdrop = event.isPrimary && event.button === 0 && event.target === viewer && outsideFrame(event);
    });
    viewer.addEventListener('pointercancel', () => { pressedBackdrop = false; swipe = null; });
    viewer.addEventListener('click', event => {
        const startedOutside = pressedBackdrop;
        pressedBackdrop = false;
        if (startedOutside && event.button === 0 && event.target === viewer && outsideFrame(event)) viewer.close();
    });

    function clearAnimation() {
        animation?.cancel();
        outgoingAnimation?.cancel();
        outgoing?.remove();
        outgoing = null;
    }

    const wrap = value => (value + items.length) % items.length;
    function show(value, animate = true) {
        if (!items.length) return;
        index = wrap(value);
        const selected = items[index];
        const currentRequest = ++request;
        const loading = new Image();
        loading.src = selected.src;
        const ready = selected.image.complete && selected.image.naturalWidth
            ? Promise.resolve()
            : loading.decode().catch(() => {});
        ready.then(() => {
            if (currentRequest !== request || !viewer.open) return;
            clearAnimation();
            const crossfade = animate && !reduceMotion.matches && image.hasAttribute('src');
            if (crossfade) {
                outgoing = image.cloneNode();
                outgoing.removeAttribute('id');
                outgoing.alt = '';
                outgoing.setAttribute('aria-hidden', 'true');
                outgoing.className = 'project-viewer-outgoing';
                image.after(outgoing);
            }
            image.src = selected.src;
            image.alt = selected.label;
            position.textContent = `${index + 1} / ${items.length}`;
            previous.hidden = next.hidden = items.length < 2;
            if (crossfade) {
                const options = { duration: 320, easing: 'cubic-bezier(.4, 0, .2, 1)' };
                const previousImage = outgoing;
                animation = image.animate([{ opacity: 0 }, { opacity: 1 }], options);
                outgoingAnimation = previousImage.animate([{ opacity: 1 }, { opacity: 0 }], options);
                Promise.allSettled([animation.finished, outgoingAnimation.finished]).then(() => {
                    if (previousImage === outgoing) {
                        previousImage.remove();
                        outgoing = null;
                    }
                });
            }
            for (const neighbour of [wrap(index - 1), wrap(index + 1)]) {
                const src = items[neighbour].src;
                if (prefetched.has(src)) continue;
                prefetched.add(src);
                const preload = new Image();
                preload.src = src;
            }
        });
    }
    previous.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    imageArea.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'touch' || !viewer.open || items.length < 2) return;
        swipe = event.isPrimary ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
        if (swipe) imageArea.setPointerCapture(event.pointerId);
    });
    imageArea.addEventListener('pointerup', event => {
        if (!swipe || event.pointerId !== swipe.id) return;
        const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
        swipe = null;
        const threshold = Math.max(40, Math.min(imageArea.clientWidth * .12, 80));
        if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 1.25) show(index + (dx < 0 ? 1 : -1));
    });
    imageArea.addEventListener('lostpointercapture', event => {
        if (event.pointerId === swipe?.id) swipe = null;
    });
    viewer.addEventListener('keydown', event => {
        if (items.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        show(index + (event.key === 'ArrowRight' ? 1 : -1));
    });
    viewer.addEventListener('close', () => {
        swipe = null;
        pressedBackdrop = false;
        request++;
        clearAnimation();
        image.removeAttribute('src');
        image.alt = '';
        position.textContent = '';
    });
    return {
        add(artwork, label) {
            let itemIndex = items.findIndex(item => item.src === artwork.src);
            if (itemIndex < 0) {
                itemIndex = items.length;
                items.push({ image: artwork, src: artwork.src, label });
            }
            return () => {
                previous.hidden = next.hidden = items.length < 2;
                viewer.showModal();
                show(itemIndex, false);
            };
        },
    };
}
