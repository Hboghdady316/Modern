import { readFile, writeFile, readdir, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { pageMetadata, replacePageMetadata, publicProjects, siteOrigin } from '../site/js/seo-metadata.js';
const root = fileURLToPath(new URL('../site/', import.meta.url));
const content = JSON.parse(await readFile(path.join(root,'data/content.json'),'utf8'));
const pages = ['index.html','work.html','services.html','contact.html','privacy.html','project.html','404.html',
    ...(await readdir(path.join(root,'portfolio'))).filter(f => f.endsWith('.html')).map(f => 'portfolio/'+f),
    'assets/projects/aman-products-magazine/reader.html'];
for (const page of pages) {
    const file = path.join(root,page);
    const html = await readFile(file,'utf8');
    const output = replacePageMetadata(html,pageMetadata(content,'/'+page));
    if(output!==html)await writeFile(file,output);
}
// Static project entry pages give sharing crawlers complete metadata without JavaScript.
const generated = path.join(root,'projects');
await mkdir(generated,{recursive:true});
const template = await readFile(path.join(root,'project.html'),'utf8');
const published = publicProjects(content);
const expected = new Set(published.map(p => p.id+'.html'));
for(const file of await readdir(generated)) {
    if(!file.endsWith('.html')||expected.has(file))continue;
    const old = await readFile(path.join(generated,file),'utf8');
    if(old.includes('<!-- Generated project SEO page -->'))await unlink(path.join(generated,file));
}
for(const project of published) {
    let html = template.replace('<head>','<head>\n<!-- Generated project SEO page -->\n<base href="../">')
        .replace('data-portfolio-page="project"',`data-portfolio-page="project" data-project-id="${project.id}"`)
        .replace(/href="#([^"]+)"/g,`href="/projects/${project.id}.html#$1"`);
    html = replacePageMetadata(html,pageMetadata(content,'/projects/'+project.id+'.html'));
    await writeFile(path.join(generated,project.id+'.html'),html);
}
const links = [...pages.filter(p => !['project.html','404.html','portfolio/category.html'].includes(p) && !p.startsWith('assets/')).map(p=>p==='index.html'?siteOrigin+'/':siteOrigin+'/'+p),
    ...published.map(p=>siteOrigin+'/projects/'+p.id+'.html')];
await writeFile(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+links.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')+'\n</urlset>\n');
await writeFile(path.join(root,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin}/sitemap.xml\n`);
// Keep changed module versions consistent in imports, import maps and bootstrap tags.
const seoVersion = createHash('sha256').update(await readFile(path.join(root,'js/seo-metadata.js'))).digest('hex').slice(0,12);
const sourceFile = path.join(root,'js/site-content.js');
let source = await readFile(sourceFile,'utf8');
source = source.replace(/(\.\/seo-metadata\.js)(?:\?v=[a-f0-9]+)?/g,'$1?v='+seoVersion);
await writeFile(sourceFile,source);
const versions = Object.fromEntries(await Promise.all(['site-content','project','portfolio','work-cards','page-transitions'].map(async name=>[name,createHash('sha256').update(await readFile(path.join(root,'js/'+name+'.js'))).digest('hex').slice(0,12)])));
const magazineVersion=createHash('sha256').update(await readFile(path.join(root,'js/magazine-presentation.js'))).digest('hex').slice(0,12);
const projectFile=path.join(root,'js/project.js');
let projectSource=await readFile(projectFile,'utf8');
projectSource=projectSource.replace(/(\.\/magazine-presentation\.js\?v=)[a-f0-9]+/g,'$1'+magazineVersion);
await writeFile(projectFile,projectSource);
versions.project=createHash('sha256').update(projectSource).digest('hex').slice(0,12);
for(const page of [...pages,...published.map(p=>'projects/'+p.id+'.html')]) {
    const file=path.join(root,page);let html=await readFile(file,'utf8');
    for(const [name,version] of Object.entries(versions))html=html.replace(new RegExp(`(js/${name}\\.js\\?v=)[a-f0-9]+`,'g'),'$1'+version);
    await writeFile(file,html);
}
console.log(`Prepared SEO for ${pages.length} pages and ${published.length} published projects; sitemap contains ${links.length} URLs.`);
