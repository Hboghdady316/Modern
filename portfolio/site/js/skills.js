import { siteContent, whenReady } from './site-content.js';
import { createFallbackGalaxy } from './galaxy-fallback.js';

whenReady(() => {
    const container = document.getElementById('skills-canvas-target');
    if (!container || !siteContent.settings.sections.skills) return;
    const skills = siteContent.skills || [];
    const panel = document.getElementById('skill-detail-panel');
    let pressedBackdrop = false;
    const outsideFrame = event => {
        const bounds = panel.getBoundingClientRect();
        return event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom;
    };
    panel.addEventListener('pointerdown', event => {
        pressedBackdrop = event.isPrimary && event.button === 0 && event.target === panel && outsideFrame(event);
    });
    panel.addEventListener('pointercancel', () => { pressedBackdrop = false; });
    panel.addEventListener('close', () => { pressedBackdrop = false; });
    panel.addEventListener('click', event => {
        const startedOutside = pressedBackdrop;
        pressedBackdrop = false;
        if (startedOutside && event.button === 0 && event.target === panel && outsideFrame(event)) panel.close();
    });
    if (!skills.length) {
        container.textContent = 'Skills coming soon.';
        container.style.minHeight = '0';
        return;
    }
    createFallbackGalaxy(container, {
        projects: skills,
        getLayout: () => siteContent.settings.defaultLayout,
        label: 'Skill planets',
        labelFor: skill => Number.isFinite(skill.level) ? `${skill.name} · ${skill.level}%` : skill.name,
        onSelect(skill) {
            document.getElementById('skill-dialog-title').textContent = skill.name;
            document.getElementById('skill-dialog-category').textContent = skill.category;
            const rated = Number.isFinite(skill.level);
            const meter = document.getElementById('skill-dialog-meter');
            const level = document.getElementById('skill-dialog-level');
            document.getElementById('skill-dialog-rating').hidden = !rated;
            meter.hidden = !rated;
            meter.value = rated ? skill.level : 0;
            meter.style.setProperty('--skill-meter-color', skill.color);
            level.hidden = !rated;
            level.textContent = rated ? `${skill.level}%` : '';
            const description = document.getElementById('skill-dialog-description');
            description.textContent = skill.description;
            description.hidden = !skill.description;
            panel.showModal();
        },
    });
});
