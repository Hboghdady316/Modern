import { siteContent, whenReady } from './site-content.js';
import { createFallbackGalaxy } from './galaxy-fallback.js';

whenReady(() => {
    const container = document.getElementById('skills-canvas-target');
    if (!container || !siteContent.settings.sections.skills) return;
    const skills = siteContent.skills || [];
    const panel = document.getElementById('skill-detail-panel');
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
            meter.hidden = !rated;
            meter.value = rated ? skill.level : 0;
            level.hidden = !rated;
            level.textContent = rated ? `${skill.level}%` : '';
            const description = document.getElementById('skill-dialog-description');
            description.textContent = skill.description;
            description.hidden = !skill.description;
            panel.showModal();
        },
    });
});
