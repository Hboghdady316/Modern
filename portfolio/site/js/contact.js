import { styleSelects } from "./select-menu.js";
import { siteContent, whenReady } from './site-content.js';

whenReady(() => {
    const profile = siteContent.profile;
    const phone = (profile.phone || '').replace(/\D/g, '');
    const linkedin = profile.socials.find(link => link.name.toLowerCase() === 'linkedin' && link.url);
    const icons = {
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
        linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m0-10v.01M11 17v-7m0 3a3 3 0 0 1 6 0v4"/>',
        message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
        phone: '<path d="m5 3 4 1 1 5-3 2a16 16 0 0 0 6 6l2-3 5 1 1 4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    };
    const actions = [
        { name: 'E-Mail', href: `mailto:${profile.email}`, icon: 'mail', available: profile.email },
        { name: 'WhatsApp', href: `https://wa.me/${phone}`, icon: 'message', available: phone },
        { name: 'LinkedIn', href: linkedin?.url, icon: 'linkedin', available: linkedin },
        { name: 'Make A Call', href: `tel:+${phone}`, icon: 'phone', available: phone },
    ];
    const wrap = document.getElementById('contact-actions');
    const links = actions.filter(link => link.available).map(link => {
        const a = document.createElement('a');
        a.className = 'contact-action'; a.href = link.href;
        a.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[link.icon]}</svg>`;
        const label = document.createElement('span');
        label.textContent = link.name; a.append(label);
        if (link.href.startsWith('https:')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        return a;
    });
    wrap?.replaceChildren(...links);
    const form = document.getElementById('contact-form');
    if (!form) return;
    const extra = document.getElementById('inquiry-fields');
    const fields = {
        project: [['service','Service'], ['timeline','Target timeline'], ['budget','Budget range'], ['reference','Reference link']],
        job: [['company','Company'], ['role','Role'], ['arrangement','Working arrangement'], ['reference','Job description link']],
        other: [['company','Organization'], ['reference','Profile link']],
    };
    function refreshFields() {
        extra.replaceChildren(...fields[form.elements.type.value].map(([name, title]) => {
            const label = document.createElement('label'), input = document.createElement('input');
            label.textContent = title;
            input.name = name; input.maxLength = 300; input.className = 'input';
            label.append(input);
            return label;
        }));
    }
    form.elements.type.addEventListener('change', refreshFields);
    refreshFields();
    styleSelects(form);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const status = document.getElementById('inquiry-status'), button = form.querySelector('button[type=submit]');
        button.disabled = true;
        status.textContent = 'Sending…';
        try {
            const response = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
            if (!response.ok) throw Error((await response.json()).error);
            status.textContent = 'Message sent. Thank you for getting in touch.';
            form.reset(); refreshFields();
        } catch (e) {
            status.textContent = (e.message || 'Could not send your message.') + ' Your message is still here. You can also email ' + siteContent.profile.email + '.';
        } finally { button.disabled = false; }
    });
});
