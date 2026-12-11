import { headerMarkup, footerMarkup } from './public-markup.js';
// The same navigation is mounted on every public page, independent of the content request.
const header = document.getElementById('site-header');
if (header) {
    const base = new URL('../', import.meta.url);
    const keepPreview = new URLSearchParams(location.search).get('preview') === '1';
    if (!header.firstElementChild) header.innerHTML = headerMarkup({ base, preview: keepPreview, path: location.pathname, hash: location.hash });
    const menuToggle = header.querySelector('.site-menu-toggle');
    const navigation = header.querySelector('.site-menu');
    const mobileMenu = window.matchMedia('(max-width: 900px)');
    let drawer;
    function setMenuOpen(open, returnFocus = false) {
        if (!drawer) return;
        const expanded = Boolean(open && mobileMenu.matches);
        if (expanded && !drawer.open) {
            const scrollbar = window.innerWidth - document.documentElement.clientWidth;
            document.documentElement.style.setProperty('--mobile-menu-scrollbar', scrollbar + 'px');
            document.documentElement.classList.add('mobile-menu-open');
            drawer.showModal();
        } else if (!expanded) {
            if (drawer.open) drawer.close();
            document.documentElement.classList.remove('mobile-menu-open');
            document.documentElement.style.removeProperty('--mobile-menu-scrollbar');
        }
        header.toggleAttribute('data-menu-open', expanded);
        menuToggle?.setAttribute('aria-expanded', String(expanded));
        menuToggle?.setAttribute('aria-label', expanded ? 'Close navigation menu' : 'Open navigation menu');
        if (returnFocus && mobileMenu.matches) menuToggle?.focus({ preventScroll: true });
    }
    if (menuToggle && navigation) {
        const navigationPosition = document.createComment('Primary navigation position');
        navigation.before(navigationPosition);
        drawer = document.createElement('dialog');
        drawer.className = 'mobile-nav-drawer';
        drawer.id = 'site-navigation-drawer';
        drawer.setAttribute('aria-label', 'Navigation menu');
        drawer.innerHTML = '<div class="mobile-nav-drawer-head"><h2 class="font-sora">Menu</h2><button type="button" class="mobile-nav-close" aria-label="Close navigation menu" autofocus><span aria-hidden="true">×</span></button></div>';
        document.body.append(drawer);
        menuToggle.setAttribute('aria-controls', drawer.id);
        menuToggle.setAttribute('aria-haspopup', 'dialog');
        menuToggle.hidden = false;
        header.classList.add('site-nav-ready');
        menuToggle.addEventListener('click', () => setMenuOpen(!drawer.open));
        drawer.querySelector('.mobile-nav-close').addEventListener('click', () => setMenuOpen(false, true));
        drawer.addEventListener('cancel', event => {
            event.preventDefault();
            setMenuOpen(false, true);
        });
        drawer.addEventListener('close', () => { if (!drawer.open) setMenuOpen(false); });
        drawer.addEventListener('click', event => {
            const bounds = drawer.getBoundingClientRect();
            if (event.target === drawer && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom))
                setMenuOpen(false, true);
        });
        function positionNavigation() {
            setMenuOpen(false);
            if (mobileMenu.matches) drawer.append(navigation);
            else navigationPosition.after(navigation);
        }
        positionNavigation();
        mobileMenu.addEventListener('change', positionNavigation);
        window.addEventListener('pageshow', () => setMenuOpen(false));
    }
    function syncCurrentLink() {
        for (const anchor of navigation?.querySelectorAll('a[href]:not([data-header-cv])') || []) {
            const url = new URL(anchor.href);
            if (location.pathname.replace(/\/index\.html$/, '/') === url.pathname && location.hash === url.hash)
                anchor.setAttribute('aria-current', url.hash ? 'location' : 'page');
            else anchor.removeAttribute('aria-current');
        }
    }
    syncCurrentLink();
    window.addEventListener('hashchange', syncCurrentLink);
    function followNavigation(event) {
        const clickedLink = event.target.closest('.site-menu a[href], [data-home][href]');
        if (clickedLink) setMenuOpen(false);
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
    }
    header.addEventListener('click', followNavigation);
    drawer?.addEventListener('click', followNavigation);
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
