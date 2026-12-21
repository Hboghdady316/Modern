import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pageMetadata, metadataMarkup, replacePageMetadata, publicProjects, professionalRole } from '../site/js/seo-metadata.js';
const root = fileURLToPath(new URL('../site/', import.meta.url));
const content = JSON.parse(await readFile(path.join(root,'data/content.json'),'utf8'));
const decode = value => value.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');

test('all public documents identify the designer consistently before JavaScript runs', async () => {
    const files = [
        ...(await readdir(root)).filter(f=>f.endsWith('.html')),
        ...(await readdir(path.join(root,'portfolio'))).filter(f=>f.endsWith('.html')).map(f=>'portfolio/'+f),
        ...(await readdir(path.join(root,'projects'))).filter(f=>f.endsWith('.html')).map(f=>'projects/'+f),
        'assets/projects/aman-products-magazine/reader.html',
    ];
    for(const file of files) {
        const head=(await readFile(path.join(root,file),'utf8')).split('</head>')[0];
        const title=decode(head.match(/<title>([\s\S]*?)<\/title>/)[1]);
        assert.ok(title.includes(professionalRole),file);
        assert.equal((head.match(/<title>/g)||[]).length,1,file);
        const tags=[...head.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)">/g)];
        const meta=new Map(tags.map(([,key,value])=>[key,decode(value)]));
        for(const key of ['description','og:title','og:description','twitter:title','twitter:description']) {
            assert.equal(tags.filter(([,name])=>name===key).length,1,`${file}: ${key}`);
            assert.ok(meta.get(key).includes(professionalRole),`${file}: ${key}`);
            assert.doesNotMatch(meta.get(key),/developer|full.stack|creative technologist|John Doe/i);
        }
        assert.equal(meta.get('og:title'),title,file);
        assert.equal(meta.get('twitter:description'),meta.get('description'),file);
        assert.equal((head.match(/rel="canonical"/g)||[]).length,1,file);
        const canonical=decode(head.match(/rel="canonical" href="([^"]+)"/)[1]);
        assert.equal(meta.get('og:url'),canonical,file);
        assert.ok(canonical.startsWith('https://hboghdady.com/'),file);
        const graph=JSON.parse(head.match(/<script type="application\/ld\+json" id="portfolio-structured-data">([\s\S]*?)<\/script>/)[1]);
        assert.equal(graph['@graph'].find(item=>item['@type']==='Person').jobTitle,professionalRole,file);
    }
});

test('old project links and static sharing pages resolve to the same canonical metadata', async () => {
    const projects=publicProjects(content);
    assert.ok(projects.length);
    for(const project of projects) {
        const old=pageMetadata(content,`/project.html?id=${project.id}&utm_source=test`);
        const current=pageMetadata(content,`/projects/${project.id}.html`);
        assert.deepEqual(old,current);
        assert.equal(old.robots,'index,follow');
        assert.equal(new URL(old.canonical).search,'');
        const html=await readFile(path.join(root,'projects',project.id+'.html'),'utf8');
        assert.ok(html.includes(`data-project-id="${project.id}"`));
        assert.ok(html.includes('<base href="../">'));
        const skip=html.match(/class="skip-link" href="([^"]+)"/)[1];
        assert.equal(new URL(skip,new URL('../',old.canonical)).pathname,new URL(old.canonical).pathname);
        assert.ok(decode(html.match(/<title>(.*?)<\/title>/)[1]).startsWith(project.title+' | '));
    }
    const sitemap=await readFile(path.join(root,'sitemap.xml'),'utf8');
    for(const project of projects)assert.ok(sitemap.includes(`/projects/${project.id}.html`));
    assert.doesNotMatch(sitemap,/404\.html|preview=|project\.html\?/);
});

test('previews, unavailable projects, collections and error pages are not indexed', () => {
    const project=publicProjects(content)[0];
    assert.equal(pageMetadata(content,`/project.html?id=${project.id}&preview=1`).robots,'noindex,nofollow');
    for(const url of ['/project.html?id=missing','/portfolio/category.html?id=missing','/404.html','/missing-page.html']) {
        assert.equal(pageMetadata(content,url).robots,'noindex,follow');
    }
    const hidden=structuredClone(content);
    hidden.categories[0].projects[0].visible=false;
    assert.equal(pageMetadata(hidden,`/project.html?id=${hidden.categories[0].projects[0].id}`).robots,'noindex,follow');
    assert.equal(pageMetadata(content,'/work.html',{notFound:true}).robots,'noindex,follow');
});

test('metadata rendering replaces old tags once and escapes user supplied markup', () => {
    const data=structuredClone(content);
    data.profile.name='Name </script><script>alert(1)</script> & "quoted"';
    const metadata=pageMetadata(data,'/');
    const html='<head><title>Old developer title</title><meta name="description" content="old"><meta property="og:title" content="old"><link rel="canonical" href="https://example.org/"></head>';
    const once=replacePageMetadata(html,metadata);
    assert.equal(replacePageMetadata(once,metadata),once);
    assert.doesNotMatch(once,/<script>alert|Old developer title|https:\/\/example\.org/);
    assert.ok(metadataMarkup(metadata).includes('\\u003c/script>'));
    assert.equal((once.match(/<title>/g)||[]).length,1);
});
