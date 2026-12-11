import { headerMarkup, footerMarkup } from './public-markup.js';
// The same navigation is mounted on every public page, independent of the content request.
const header = document.getElementById('site-header');
if (header) {
    const base = new URL('../', import.meta.url);
    const keepPreview = new URLSearchParams(location.search).get('preview') === '1';
    if (!header.firstElementChild) header.innerHTML = headerMarkup({ base, preview: keepPreview, path: location.pathname, hash: location.hash });
    const menuToggle = header.querySelector('.site-menu-toggle');
    const mobileMenu = window.matchMedia('(max-width: 900px)');
    function setMenuOpen(open, returnFocus = false) {
        const expanded = Boolean(open && mobileMenu.matches);
        header.toggleAttribute('data-menu-open', expanded);
        menuToggle?.setAttribute('aria-expanded', String(expanded));
        menuToggle?.setAttribute('aria-label', expanded ? 'Close navigation menu' : 'Open navigation menu');
        if (returnFocus) menuToggle?.focus();
    }
    if (menuToggle) {
        menuToggle.hidden = false;
        header.classList.add('site-nav-ready');
        menuToggle.addEventListener('click', () => setMenuOpen(!header.hasAttribute('data-menu-open')));
        header.addEventListener('keydown', event => {
            if (event.key === 'Escape' && header.hasAttribute('data-menu-open')) {
                event.preventDefault();
                setMenuOpen(false, true);
            }
        });
        document.addEventListener('pointerdown', event => {
            if (!header.contains(event.target)) setMenuOpen(false);
        });
        header.addEventListener('focusout', event => {
            if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenuOpen(false);
        });
        header.addEventListener('click', event => {
            if (event.target.closest('.site-menu a, [data-home]')) setMenuOpen(false);
        });
        mobileMenu.addEventListener('change', () => setMenuOpen(false));
        window.addEventListener('pageshow', () => setMenuOpen(false));
    }
    function syncCurrentLink() {
        for (const anchor of header.querySelectorAll('.site-menu a[href]:not([data-header-cv])')) {
            const url = new URL(anchor.href);
            if (location.pathname.replace(/\/index\.html$/, '/') === url.pathname && location.hash === url.hash)
                anchor.setAttribute('aria-current', url.hash ? 'location' : 'page');
            else anchor.removeAttribute('aria-current');
        }
    }
    syncCurrentLink();
    window.addEventListener('hashchange', syncCurrentLink);
    header.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const anchor = event.target.closest('.site-menu a[href]:not([data-header-cv]), [data-home][href]');
        if (!anchor || anchor.target || anchor.hasAttribute('download')) return;
        const destination = new URL(anchor.href);
        // Other destinations already get a full document navigation. For fragments
        // in the current document, preserve the destination in history and reload it.
        if (destination.origin !== location.origin || destination.pathname !== location.pathname || destination.search !== location.search) return;
        event.preventDefault();
        if (destination.hash !== location.hash) history.pushState(null, '', destination.href);
        if (!destination.hash) history.scrollRestoration = 'manual';
        location.reload();
    });
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(() => {
            document.documentElement.style.setProperty('--site-header-height', header.offsetHeight + 'px');
        }).observe(header);
    }
}

const footer = document.getElementById('site-footer');
if (footer && !footer.firstElementChild) {
    footer.innerHTML = footerMarkup({
        base: new URL('../', import.meta.url),
        preview: new URLSearchParams(location.search).get('preview') === '1',
    });
}
