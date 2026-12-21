import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { validateContent } from '../admin/validation.mjs';
const root = fileURLToPath(new URL('../site/', import.meta.url));
const content = JSON.parse(await readFile(path.join(root, 'data/content.json'), 'utf8'));
validateContent(content);
for (const category of content.categories) {
  const file = path.resolve(root, category.image);
  if (!file.startsWith(root) || !(await stat(file)).isFile()) throw Error(`Missing category cover: ${category.name}`);
}
console.log(`Validated public content, ${content.categories.length} category covers and ${content.categories.flatMap(c => c.projects).length} projects. Static site ready in portfolio/site.`);
