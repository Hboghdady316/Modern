import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stampProjectPublications } from '../admin/publications.mjs';
import { validateContent } from '../admin/validation.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const file = new URL('../site/data/content.json', import.meta.url);
const text = await readFile(file, 'utf8');
const content = JSON.parse(text);
const previous = JSON.parse(execFileSync('git', ['show', 'HEAD:portfolio/site/data/content.json'], { cwd: root, encoding: 'utf8' }));
// Recover audited dates while migrating the older Git catalogue once.
const history = await readFile(new URL('../../project-preparation/publication-history.json', import.meta.url), 'utf8')
    .then(JSON.parse).catch(error => { if (error.code === 'ENOENT') return { projects: {} }; throw error; });
for (const project of previous.categories.flatMap(category => category.projects)) {
    if (!project.publishedAt && history.projects[project.id]) project.publishedAt = history.projects[project.id].publishedAt;
}
stampProjectPublications(content, previous, { publish: true });
validateContent(content);
await writeFile(file, JSON.stringify(content, null, 2) + '\n');
console.log('First publication timestamps recorded; existing project dates preserved.');
