import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { escape } from '../.build/components/layout.js';
const read = (p) => readFile(p, 'utf8');
const routes = ['index', 'menu', 'catering', 'about', 'gallery', 'contact', 'thank-you', '404'];
test('all routes have one h1, metadata, main landmark, active navigation and working local references', async () => {
  for (const page of routes) {
    const html = await read(`dist/${page}.html`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, page);
    assert.match(html, /<main id="main-content"/);
    assert.match(html, /<meta name="description"/);
    if (!['thank-you', '404'].includes(page))
      assert.match(html, new RegExp(`href="${page}.html" aria-current="page"`));
    for (const [, ref] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
      if (/^(https?:|tel:|mailto:)/.test(ref)) continue;
      const [path, anchor] = ref.split('#');
      const target = path ? resolve('dist', path.replace(/^\//, '')) : resolve(`dist/${page}.html`);
      assert.ok((await stat(target)).isFile(), `${page}: ${ref}`);
      if (anchor)
        assert.ok((await read(target)).includes(`id="${anchor}"`), `${page}: missing ${ref}`);
    }
  }
});
test('primary navigation keeps the home control in the wordmark and footer', async () => {
  const html = await read('dist/index.html');
  const primary = html.match(/<nav id="site-nav"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.equal((primary.match(/<a href=/g) || []).length, 5); // five focused destinations
  assert.ok(primary.includes('class="header-book"')); // the mobile booking action
  assert.ok(!primary.includes('>Home</a>'));
  assert.match(
    html,
    /<nav aria-label="Footer">[\s\S]*<a href="index\.html" aria-current="page">Home<\/a>/,
  );
});
test('all original menu categories and records appear in generated HTML', async () => {
  const data = JSON.parse(await read('src/data/menu.json'));
  const html = await read('dist/menu.html');
  assert.equal(data.categories.length, 8);
  for (const category of data.categories) {
    assert.ok(html.includes(`id="${category.id}"`));
    if (category.description) assert.ok(html.includes(escape(category.description)));
    for (const item of category.items) {
      assert.ok(html.includes(escape(item.name)));
      for (const bullet of item.bullets || []) assert.ok(html.includes(escape(bullet)));
    }
  }
  assert.ok(!html.includes('menu.js'), 'menu should not depend on a runtime fetch');
});
test('all catering and award records survive the rebuild', async () => {
  const data = JSON.parse(await read('src/data/services.json'));
  const catering = await read('dist/catering.html');
  const about = await read('dist/about.html');
  for (const service of data.service_types) {
    assert.ok(catering.includes(escape(service.title)));
    assert.ok(catering.includes(escape(service.description)));
  }
  for (const step of data.process) assert.ok(catering.includes(escape(step.text)));
  for (const award of data.awards) assert.ok(about.includes(escape(award.details)));
});
test('gallery links explicitly reference 15 existing full-size photos', async () => {
  const data = JSON.parse(await read('src/data/gallery.json'));
  const html = await read('dist/gallery.html');
  assert.equal(data.length, 15);
  assert.equal((html.match(/data-gallery /g) || []).length, 15);
  for (const photo of data) {
    assert.ok(html.includes(photo.src));
    assert.ok((await stat(`dist/${photo.src}`)).size > 0);
  }
});
test('HTML escaping does not allow content to become markup', () => {
  assert.equal(escape('<script>"&\''), '&lt;script&gt;&quot;&amp;&#39;');
});
test('production contains no development dependencies, config examples or private files', async () => {
  const visit = async (dir) => {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      assert.ok(
        ![
          'node_modules',
          '.env',
          'config.php',
          'config.example.php',
          'composer.lock',
          'package-lock.json',
          '.git',
        ].includes(e.name),
        p,
      );
      if (e.isDirectory()) await visit(p);
    }
  };
  await visit('dist');
});
test('critical source media are copied without changes', async () => {
  for (const file of [
    'bbqmenu.png',
    'videos/bills-through-the-years.mp4',
    'videos/commercial-through-the-years.mp4',
  ]) {
    const hash = async (p) =>
      createHash('sha256')
        .update(await readFile(p))
        .digest('hex');
    assert.equal(await hash(`public/${file}`), await hash(`dist/${file}`));
  }
});
