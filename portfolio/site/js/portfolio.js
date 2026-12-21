import { markProjectTransition } from './transition-elements.js';
import { bindBackdropClose } from './dialog-controls.js';
import { siteContent, isPreview, previewLink } from "./site-content.js";
import { portfolioCategories } from "./portfolio-data.js";
import { styleSelects } from './select-menu.js';
import { populateSort, sortProjects, saveCollectionState } from './project-sorting.js';
import { bindCollectionView } from './collection-view.js';

const artworkSource = (value = '') => value.replace(/^(?:\.\.\/)?assets\//, '../assets/') || '../assets/placeholder.svg';

const categoryId = document.body.dataset.category === 'dynamic' ? new URLSearchParams(location.search).get('id') : document.body.dataset.category;
const category = siteContent.categories.find((item) => item.id === categoryId) || { id: document.body.dataset.category, name: document.querySelector('h1').textContent, visible: false, description: 'This collection is currently unavailable.', formats: [], projects: [] };
const categoryProjects = category.visible ? category.projects.filter(project => project.visible) : [];
document.querySelector('h1').textContent = category.name;
document.querySelector('.breadcrumb [aria-current]').textContent = category.name;
document.querySelector('.intro-copy').textContent = category.description;
document.querySelector('.intro-bottom > span').textContent = category.formats.join(' · ').toUpperCase();
document.querySelector('.preview-note').hidden = !category.visible || !categoryProjects.some(project => project.placeholder);
document.getElementById('empty-state').textContent = !category.visible ? 'This collection is currently unavailable.' : categoryProjects.length ? 'No matching projects. Try another search or select All work.' : 'Projects coming soon.';

const filterContainer = document.getElementById("collection-filters");
["all", ...new Set(categoryProjects.map((project) => project.platform))].forEach((value) => {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.filter = value;
  button.textContent = value === "all" ? "All work" : value;
  button.setAttribute("aria-pressed", String(value === "all"));
  filterContainer.appendChild(button);
});
const switcher = document.querySelector(".category-switcher");
portfolioCategories.forEach((item) => {
  const link = document.createElement("a");
  link.href = previewLink(item.url.replace(/^portfolio\//, './'));
  link.textContent = item.name;
  if (item.id === category.id) link.setAttribute("aria-current", "page");
  switcher.appendChild(link);
});

const list = document.getElementById("project-list");
const search = document.getElementById("project-search");
const dialog = document.getElementById("artwork-dialog");
const sort = document.getElementById('project-sort');
const params = new URLSearchParams(location.search);
let filter = categoryProjects.some(project => project.platform === params.get('type')) ? params.get('type') : 'all';
search.value = params.get('q') || '';
populateSort(sort, params.get('sort'));
document.querySelectorAll('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
styleSelects();
bindCollectionView(list, { defaultView: 'list' });

function openArtwork(project) {
  const image = document.getElementById("artwork-image");
  const video = document.getElementById('artwork-video');
  const videoLink = document.getElementById('artwork-video-link');
  const directVideo = project.videoUrl && /\.(mp4|webm)(?:[?#].*)?$/i.test(project.videoUrl);
  video.hidden = !directVideo; image.hidden = !!directVideo;
  if (directVideo) video.src = project.videoUrl; else video.removeAttribute('src');
  videoLink.hidden = !project.videoUrl || !!directVideo;
  if (project.videoUrl) videoLink.href = project.videoUrl;
  image.src = artworkSource(project.image);
  image.onerror = () => { image.onerror = null; image.src = '../assets/placeholder.svg'; };
  image.alt = project.alt || (project.placeholder ? `Layout preview for ${project.title}; original artwork to come` : project.title);
  document.getElementById("artwork-title").textContent = project.title;
  document.getElementById("artwork-description").textContent = project.description;
  document.getElementById("artwork-status").textContent = project.placeholder ? "Placeholder artwork: this is a layout preview, not a completed client project." : "";
  dialog.querySelector(".eyebrow").textContent = project.placeholder ? "COLLECTION PREVIEW" : category.name.toUpperCase();
  dialog.showModal();
}

function renderProjects() {
  const query = search.value.trim().toLowerCase();
  const projects = sortProjects(categoryProjects.filter((p) => (filter === "all" || p.platform === filter) && `${p.title} ${p.description} ${p.platform} ${p.format}`.toLowerCase().includes(query)), sort.value);
  saveCollectionState({ type: filter, q: search.value, sort: sort.value });
  list.replaceChildren();
  projects.forEach((project, index) => {
    const row = document.createElement("article");
    row.className = "project-row";
    // Fixed template; project content is assigned as text below.
    row.innerHTML = `<button class="project-thumb" type="button"><img loading="lazy" width="600" height="450" /></button><div><p class="eyebrow"></p><h3></h3><p class="description"></p></div><div class="project-meta"><span class="index"></span><div class="tags"><span class="platform"></span><span class="format"></span></div><a class="view-button"></a></div>`;
    row.querySelector(".eyebrow").textContent = project.placeholder ? "LAYOUT PREVIEW / ARTWORK TO COME" : category.name.toUpperCase();
    row.querySelector("h3").textContent = project.title;
    row.querySelector(".description").textContent = project.description;
    row.querySelector(".index").textContent = String(index + 1).padStart(2, "0");
    row.querySelector(".platform").textContent = project.platform;
    row.querySelector(".format").textContent = project.format;
    const image = row.querySelector("img");
    image.src = artworkSource(project.image);
    image.onerror = () => { image.onerror = null; image.src = '../assets/placeholder.svg'; };
    image.alt = project.alt || (project.placeholder ? `Placeholder composition for ${project.title}` : project.title);
    const link = row.querySelector(".view-button");
    link.href = previewLink(isPreview ? `../project.html?id=${encodeURIComponent(project.id)}` : `../projects/${encodeURIComponent(project.id)}.html`);
    link.textContent = "View project";
    link.setAttribute("aria-label", `View project: ${project.title}`);
    const thumbnail = row.querySelector(".project-thumb");
    thumbnail.setAttribute("aria-label", `Preview artwork: ${project.title}`);
    thumbnail.addEventListener("click", () => openArtwork(project));
    markProjectTransition(row, project.id, image, row.querySelector("h3"));
    list.appendChild(row);
  });
  document.getElementById("project-count").textContent = `${projects.length} ${projects.length > 0 && projects.every((p) => p.placeholder) ? (projects.length === 1 ? "layout preview" : "layout previews") : (projects.length === 1 ? "project" : "projects")}`;
  document.getElementById("empty-state").hidden = projects.length > 0;
}
document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  renderProjects();
}));
search.addEventListener("input", renderProjects);
sort.addEventListener('change', renderProjects);
document.getElementById("close-artwork").addEventListener("click", () => dialog.close());
bindBackdropClose(dialog);
renderProjects();

dialog.addEventListener("close", () => { const video = document.getElementById("artwork-video"); video.pause(); video.removeAttribute("src"); video.load(); });
