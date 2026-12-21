import { homeSectionVisible } from './home-layout.js';
import { renderServiceCards, serviceFields } from './service-content.js?v=e212fb095ec2';
import { siteContent, isPreview } from './site-content.js';

const services = (siteContent.profile.services || []).map(serviceFields).filter(service => service.title.trim());
for (const list of document.querySelectorAll('[data-service-cards]')) {
    const compact = list.hasAttribute('data-compact');
    list.innerHTML = renderServiceCards(services, siteContent.categories, { compact, preview:isPreview });
    if (compact) {
        const section = document.getElementById('services');
        section.hidden = !services.length || !homeSectionVisible(siteContent.settings,'services');
    } else {
        const empty = document.getElementById('services-empty');
        if (empty) empty.hidden = Boolean(services.length);
    }
}
if (siteContent.profile.servicesIntroduction) {
    for (const introduction of document.querySelectorAll('[data-services-introduction]')) {
        introduction.textContent = siteContent.profile.servicesIntroduction;
    }
}
