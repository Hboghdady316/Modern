import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderServiceCards, renderServicesPage } from '../site/js/service-content.js';
const root = fileURLToPath(new URL('../site/', import.meta.url));

test('services page includes the published categories and introduction without JavaScript', async () => {
  const content=JSON.parse(await readFile(path.join(root,'data/content.json'),'utf8'));
  const html=await readFile(path.join(root,'services.html'),'utf8');
  assert.equal((html.match(/class="project-panel service-card"/g)||[]).length,content.profile.services.length);
  assert.ok(html.includes('data-services-introduction'));
  assert.ok(html.includes('<p id="services-empty" hidden>'));
  for(const category of content.categories.filter(item=>item.visible!==false)) {
    assert.ok(content.profile.services.some(service=>service.title===category.name),category.name);
    assert.ok(html.includes(`href="${category.url}"`),category.name);
  }
  assert.equal(renderServicesPage(html,content),html,'rendering must replace rather than duplicate existing cards');
});

test('service cards escape owner text and keep category links and previews internal', () => {
  const entries=[{title:'Branding',description:'<img src=x onerror=alert(1)> & details',process:''}];
  const html=renderServiceCards(entries,[{name:'Branding',url:'portfolio/logos-branding.html',visible:true}],{preview:true});
  assert.match(html,/href="portfolio\/logos-branding.html\?preview=1"/);
  assert.doesNotMatch(html,/<img/);
  assert.match(html,/&lt;img/);
  const unsafe=renderServiceCards(entries,[{name:'Branding',url:'javascript:alert(1)'}]);
  assert.match(unsafe,/href="work.html"/);
  assert.doesNotMatch(unsafe,/javascript:/);
  const compact=renderServiceCards(['Legacy title | Legacy description | Legacy process'],[],{compact:true});
  assert.match(compact,/<h3/);
  assert.doesNotMatch(compact,/project-actions|Legacy process/);
});

test('every category cover resolves to readable artwork without temporary labels', async () => {
  const content = JSON.parse(await readFile(path.join(root, 'data/content.json'), 'utf8'));
  for (const category of content.categories) {
    const filename = path.resolve(root, category.image);
    assert.ok(filename.startsWith(root), category.name);
    const bytes = await readFile(filename);
    const type = path.extname(filename);
    if (type === '.svg') {
      const svg = bytes.toString('utf8');
      assert.match(svg, /<svg\b/);
      assert.doesNotMatch(svg, /PLACEHOLDER|ARTWORK TO COME|PROJECTS TO COME/);
    } else if (type === '.webp') {
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    } else if (type === '.png') assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a');
    else if (['.jpg', '.jpeg'].includes(type)) assert.equal(bytes.readUInt16BE(0), 0xffd8);
    else assert.fail(`Unsupported category artwork: ${category.name}`);
  }
});

test('homepage sharing metadata is static and points to a real square JPEG', async () => {
  const html = await readFile(path.join(root, 'index.html'), 'utf8');
  const head = html.split('</head>')[0];
  const tags = [...head.matchAll(/<meta\s+(?:property|name)="([^"]+)"\s+content="([^"]*)"\s*\/?\s*>/g)];
  const values = new Map(tags.map(([, key, value]) => [key, value]));
  for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt']) {
    assert.equal(tags.filter(([, name]) => name === key).length, 1, `${key} must be available once without running JavaScript`);
    assert.ok(values.get(key));
  }
  assert.equal(values.get('og:url'), 'https://hboghdady.com/');
  assert.equal(values.get('og:type'), 'website');
  assert.equal(values.get('og:image:secure_url'), values.get('og:image'));
  assert.equal(values.get('twitter:card'), 'summary');
  assert.equal(values.get('twitter:image'), values.get('og:image'));
  const imageUrl = new URL(values.get('og:image'));
  assert.equal(imageUrl.origin, 'https://hboghdady.com');
  assert.equal(imageUrl.search, '');
  const bytes = await readFile(path.join(root, imageUrl.pathname));
  assert.equal(bytes.readUInt16BE(0), 0xffd8, 'social image must be JPEG data');
  assert.ok(bytes.length < 5_000_000, 'social image must fit the LinkedIn sharing size limit');
  let dimensions;
  for (let offset = 2; offset < bytes.length - 9;) {
    assert.equal(bytes[offset], 0xff);
    const marker = bytes[offset + 1], length = bytes.readUInt16BE(offset + 2);
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      dimensions = [bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)];
      break;
    }
    assert.ok(length >= 2);
    offset += length + 2;
  }
  assert.deepEqual(dimensions, [1200, 1200]);
  assert.equal(values.get('og:image:width'), String(dimensions[0]));
  assert.equal(values.get('og:image:height'), String(dimensions[1]));
  assert.equal(values.get('og:image:type'), 'image/jpeg');
});

test('every public page resolves Three.js from bundled local assets', async () => {
  const pages = ['index.html', 'work.html', 'services.html', 'contact.html', 'privacy.html', 'project.html', '404.html', ...(await readdir(path.join(root, 'portfolio'))).filter(file => file.endsWith('.html')).map(file => `portfolio/${file}`)];
  for (const page of pages) {
    const html = await readFile(path.join(root, page), 'utf8');
    const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
    assert.ok(/^[./]/.test(map.imports.three), `${page} must not require a graphics CDN`);
    const module = map.imports.three.startsWith('/') ? path.join(root, map.imports.three.slice(1)) : path.resolve(root, path.dirname(page), map.imports.three);
    assert.ok((await stat(module)).isFile());
    const source = await readFile(module, 'utf8');
    for (const match of source.matchAll(/from\s*['"](\.\.?\/[^'"]+)['"]/g)) {
      assert.ok((await stat(path.resolve(path.dirname(module), match[1]))).isFile(), match[1]);
    }
    if (page === 'index.html') {
      const addons = path.resolve(root, map.imports['three/addons/']);
      for (const file of ['controls/OrbitControls.js', 'renderers/CSS2DRenderer.js']) assert.ok((await stat(path.join(addons, file))).isFile());
    }
  }
  assert.ok((await stat(path.join(root, 'assets/vendor/three/LICENSE'))).isFile());
});
