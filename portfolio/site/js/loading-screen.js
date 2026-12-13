(() => {
    const root = document.documentElement;
    const navigationType = performance.getEntriesByType('navigation')[0]?.type;
    let internal = navigationType === 'back_forward';
    if (navigationType !== 'reload') {
        try {
            const previous = window.navigation?.activation?.from?.url || document.referrer;
            internal ||= Boolean(previous && new URL(previous).origin === location.origin);
        } catch {}
    }
    const showSplash = !internal;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let started = performance.now();
    let leaving = false;
    let fallback;
    let minimum;
    let cleanupTimer;
    const busy = [];

    function cleanup() {
        clearTimeout(fallback); clearTimeout(minimum); clearTimeout(cleanupTimer);
        root.classList.remove('site-loading', 'site-loading-enabled');
        document.getElementById('site-splash')?.remove();
        document.removeEventListener('keydown', onKey, true);
        for (const element of busy) element.removeAttribute('aria-busy');
    }
    function reveal(immediate = false) {
        if (immediate) { leaving = true; cleanup(); return; }
        if (leaving) return;
        leaving = true;
        clearTimeout(fallback); clearTimeout(minimum);
        document.getElementById('site-splash')?.classList.add('is-leaving');
        cleanupTimer = setTimeout(cleanup, reducedMotion.matches ? 0 : 440);
    }
    function onKey(event) {
        if (event.key === 'Tab') event.preventDefault();
        if (event.key === 'Escape') reveal();
    }
    if (showSplash) {
        root.classList.add('site-loading-enabled', 'site-loading');
        document.addEventListener('keydown', onKey, true);
        // A failed module or slow network must never leave a blocking overlay.
        requestAnimationFrame(() => {
            if (leaving) return;
            started = performance.now();
            fallback = setTimeout(() => reveal(), 6500);
        });
        document.addEventListener('DOMContentLoaded', () => {
            if (leaving) return;
            for (const element of document.querySelectorAll('main:not([aria-busy])')) {
                element.setAttribute('aria-busy', 'true'); busy.push(element);
            }
        }, { once: true });
        document.addEventListener('DOMContentLoaded', async () => {
            const image = document.querySelector('#project-showcase img, .hero-content img:not([hidden])');
            const fonts = document.fonts?.ready || Promise.resolve();
            const artwork = image?.decode?.().catch(() => {}) || Promise.resolve();
            await Promise.race([Promise.allSettled([fonts, artwork]), new Promise(resolve => setTimeout(resolve, 900))]);
            if (leaving) return;
            minimum = setTimeout(() => reveal(), Math.max(0, (reducedMotion.matches ? 0 : 360) - (performance.now() - started)));
        }, { once: true });
        // Never cache the splash as part of a browser Back/Forward snapshot.
        window.addEventListener('pagehide', () => reveal(true), { once: true });
        window.addEventListener('pageshow', event => { if (event.persisted) reveal(true); });
    }

    // This classic script runs synchronously during head parsing, after the
    // import map. Parser-inserted modules defer until the body exists and keep
    // native shared element snapshots waiting for the original module graph.
    // A dynamically imported wrapper releases the snapshot barrier too early.
    const modules = [...document.querySelectorAll('meta[name="portfolio-render-module"]')].map(meta => {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = new URL(meta.content, document.baseURI).href;
        if (internal) script.setAttribute('blocking', 'render');
        return script.outerHTML;
    });
    document.write(modules.join(''));
})();
