// One navigation can reuse the public snapshot already on screen. Draft previews
// and reloads always read their authorized response or request fresh content.
// Do not reuse pre-publication-history snapshots from an already-open old page.
const key = 'portfolio-navigation-content-v2';
export function takeNavigationContent() {
    try {
        const value = JSON.parse(sessionStorage.getItem(key) || 'null');
        sessionStorage.removeItem(key);
        if (new URL(location.href).searchParams.get('preview') === '1' || performance.getEntriesByType('navigation')[0]?.type === 'reload') return null;
        if (value?.to !== location.href || Date.now() - value.time > 5000) return null;
        return value.content?.profile && value.content?.settings && Array.isArray(value.content?.categories) ? value.content : null;
    } catch { return null; }
}
export function offerNavigationContent(content, href) {
    try {
        const destination = new URL(href);
        if (new URL(location.href).searchParams.get('preview') === '1' || destination.origin !== location.origin || destination.searchParams.get('preview') === '1') return;
        if (!destination.pathname.endsWith('/') && !destination.pathname.endsWith('.html')) return;
        sessionStorage.setItem(key, JSON.stringify({ to: destination.href, time: Date.now(), content }));
    } catch {}
}
