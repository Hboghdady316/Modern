const manifest = await fetch('./manifest.json').then(response => {
  if (!response.ok) throw new Error('Could not load draft manifest.');
  return response.json();
});
const sourceById = new Map(manifest.sources.map(source => [source.id, source]));
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const nav = document.getElementById('chapter-nav');
const list = document.getElementById('chapter-list');
const sections = [];
for (const [index, chapter] of manifest.chapters.entries()) {
  const number = String(index + 1).padStart(2, '0');
  const link = element('a', '', `${number} / ${chapter.titleAr}`);
  link.href = `#${chapter.id}`;
  nav.append(link);
  const section = element('section', 'chapter');
  section.id = chapter.id;
  const heading = element('div', 'chapter-heading');
  heading.append(element('h3', '', chapter.titleAr), element('h4', '', chapter.title), element('span', 'count', `${chapter.sourceIds.length} عملًا`));
  const copy = element('div', 'chapter-copy');
  copy.append(element('p', 'chapter-desc', chapter.description));
  if (chapter.subgroups.length) copy.append(element('p', 'subgroups', chapter.subgroups.join(' / ')));
  const details = element('details', 'sources');
  const summary = element('summary', '', 'مراجع الصور والكابشن المقترح');
  const sourceList = element('ol', 'source-list');
  const rows = [];
  for (const id of chapter.sourceIds) {
    const source = sourceById.get(id);
    const row = element('li', 'source-row');
    row.append(element('span', 'source-ref', id), element('span', 'source-caption', source.caption));
    sourceList.append(row);
    rows.push({ row, searchText: `${id} ${source.caption}`.toLowerCase() });
  }
  details.append(summary, sourceList);
  section.append(element('div', 'chapter-number', number), heading, copy, details);
  list.append(section);
  sections.push({ section, link, details, rows, chapter, searchText: `${chapter.title} ${chapter.titleAr} ${chapter.description} ${chapter.subgroups.join(' ')}`.toLowerCase() });
}
const status = document.getElementById('search-status');
function filter() {
  const query = document.getElementById('search').value.trim().toLowerCase();
  let chapters = 0, artworks = 0;
  for (const item of sections) {
    const wholeChapter = !query || item.searchText.includes(query);
    let matches = 0;
    for (const {row, searchText} of item.rows) {
      row.hidden = !wholeChapter && !searchText.includes(query);
      if (!row.hidden) matches++;
    }
    item.section.hidden = !matches;
    item.link.hidden = !matches;
    if (query) item.details.open = Boolean(matches);
    else item.details.open = false;
    if (matches) chapters++;
    artworks += matches;
  }
  status.textContent = query ? `${artworks} عملًا في ${chapters} فصول مطابقة` : '14 فصلًا / 128 موضعًا مقترحًا — افتح أي فصل لمراجعة مراجعه';
}
document.getElementById('search').addEventListener('input', filter);
filter();
