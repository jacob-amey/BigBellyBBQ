import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { layout } from './components/layout.js';
import { home } from './pages/home.js';
import { menu } from './pages/menu.js';
import { catering } from './pages/catering.js';
import { about } from './pages/about.js';
import { gallery } from './pages/gallery.js';
import { contact, thankYou, notFound } from './pages/contact.js';
import { site } from './data/site.js';
import photos from './data/gallery.json' with { type: 'json' };

const pages: [string, string, string, string][] = [
  [
    'portal',
    'Staff portal',
    'Authorized staff access for Big Belly BBQ catering inquiries.',
    '<div id="portal-root"></div><noscript><section class="wrap section"><h1>Staff portal</h1><p>Enable JavaScript to sign in to the staff workspace.</p></section></noscript>',
  ],
  [
    'index',
    'Wood-smoked BBQ & catering in Western New York',
    'Big Belly BBQ brings wood-smoked meats, homemade sides, and food truck catering to Western New York events.',
    home(),
  ],
  [
    'menu',
    'The BBQ menu',
    'Explore brisket, ribs, pulled pork, chicken, whole hawg roast, and homemade sides. Request current catering prices.',
    menu(),
  ],
  [
    'catering',
    'Catering & food truck services',
    'Barbecue catering for company events, weddings, private parties, festivals, and fundraisers in Western New York.',
    catering(),
  ],
  [
    'about',
    'Meet Pit Master Pete',
    'Get to know the pitmaster and competition barbecue history behind Big Belly BBQ in Western New York.',
    about(),
  ],
  [
    'gallery',
    'Food, folks & good times',
    'Real photos and original videos from Big Belly BBQ catering and food truck events.',
    gallery(),
  ],
  [
    'contact',
    'Plan your event',
    'Ask Big Belly BBQ about availability and catering. Share your date, location, guest count, and menu preferences.',
    contact(),
  ],
  [
    'thank-you',
    'Thank you for your inquiry',
    'Next steps after sending a Big Belly BBQ booking inquiry.',
    thankYou(),
  ],
  ['404', 'Page not found', 'Find your way back to Big Belly BBQ.', notFound()],
];
await rm('dist', { recursive: true, force: true });
await mkdir('dist/css', { recursive: true });
const assets = new Set(['favicon-32x32.png', 'apple-touch-icon.png']);
for (const [page, title, description, body] of pages) {
  let html = layout(page, title, description, body).replace(/>\s+</g, '><');
  // Absolute root references let the 404 document render correctly at any missing nested path.
  if (page === '404')
    html = html.replace(/(src|href)="(?!https?:|mailto:|tel:|\/|#)([^"]+)"/g, '$1="/$2"');
  await writeFile(`dist/${page}.html`, html);
  for (const match of html.matchAll(
    /(?:src|href|poster)="((?:images\/|videos\/|bbqmenu\.png)[^"]*)"/g,
  ))
    assets.add(match[1]!);
  for (const match of html.matchAll(/srcset="([^"]+)"/g))
    for (const source of match[1]!.split(',')) assets.add(source.trim().split(' ')[0]!);
  if (page === 'contact') {
    await mkdir('dist/_server', { recursive: true });
    await writeFile(
      'dist/_server/contact-error.html',
      html
        .replace('<form id="booking-form"', '<!--SERVER-ERROR--><form id="booking-form"')
        .replace('content="index,follow"', 'content="noindex,follow"'),
    );
  }
}
for (const photo of photos) assets.add(photo.src);
for (const asset of assets) {
  await mkdir(`dist/${asset.slice(0, asset.lastIndexOf('/') + 1)}`, { recursive: true });
  await cp(`public/${asset}`, `dist/${asset}`);
}
await mkdir('dist/assets/images/optimized/brand', { recursive: true });
await cp(
  'public/images/brand/og-1200x630.jpg',
  'dist/assets/images/optimized/brand/og-1200x630.jpg',
);
await cp('src/styles/site.css', 'dist/css/site.css');
await writeFile('dist/css/no-js.css', '@media(max-width:999px){#site-nav{display:flex!important}}');
await cp('public/.htaccess', 'dist/.htaccess');
await cp('server/form-handler.php', 'dist/form-handler.php');
await cp('server/booking.php', 'dist/_server/booking.php');
await cp('server/database.php', 'dist/_server/database.php');
await cp('server/portal-api.php', 'dist/portal-api.php');
await cp('server/deny.htaccess', 'dist/_server/.htaccess');
await mkdir('dist/_server/mail', { recursive: true });
for (const file of ['Exception.php', 'PHPMailer.php', 'SMTP.php'])
  await cp(`vendor/phpmailer/phpmailer/src/${file}`, `dist/_server/mail/${file}`);
await writeFile(
  'dist/_server/event-types.php',
  `<?php\nreturn ${'[' + site.eventTypes.map((value) => "'" + value.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'").join(', ') + ']'};\n`,
);
await mkdir('dist/fonts', { recursive: true });
for (const [family, file] of [
  ['fraunces', 'fraunces-latin-600-normal.woff2'],
  ['fraunces', 'fraunces-latin-600-italic.woff2'],
  ['dm-sans', 'dm-sans-latin-400-normal.woff2'],
  ['dm-sans', 'dm-sans-latin-600-normal.woff2'],
]) {
  await cp(`node_modules/@fontsource/${family}/files/${file}`, `dist/fonts/${file}`);
}
await mkdir('dist/licenses', { recursive: true });
for (const family of ['fraunces', 'dm-sans'])
  await cp(`node_modules/@fontsource/${family}/LICENSE`, `dist/licenses/${family}.txt`);
await cp('vendor/phpmailer/phpmailer/LICENSE', 'dist/licenses/phpmailer.txt');
for (const library of ['react', 'react-dom'])
  await cp(`node_modules/${library}/LICENSE`, `dist/licenses/${library}.txt`);
const icons = [192, 512].map((size) => ({
  src: `images/brand/android-chrome-${size}x${size}.png`,
  sizes: `${size}x${size}`,
  type: 'image/png',
}));
for (const icon of icons) await cp(`public/${icon.src}`, `dist/${icon.src}`);
await writeFile(
  'dist/site.webmanifest',
  JSON.stringify(
    {
      name: site.name,
      short_name: site.name,
      icons,
      theme_color: '#faf7f0',
      background_color: '#f8f5ee',
      display: 'standalone',
    },
    null,
    2,
  ),
);
await writeFile(
  'dist/robots.txt',
  `User-agent: *\nAllow: /\nDisallow: /_server/\nDisallow: /portal-api.php\nDisallow: /portal.html\nSitemap: ${site.origin}/sitemap.xml\n`,
);
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages
    .filter(([p]) => !['thank-you', '404', 'portal'].includes(p))
    .map(([p]) => `<url><loc>${site.origin}/${p === 'index' ? '' : p + '.html'}</loc></url>`)
    .join('')}</urlset>`,
);
const menuData = JSON.parse(await readFile('src/data/menu.json', 'utf8'));
if (
  new Set(menuData.categories.map((c: { id: string }) => c.id)).size !== menuData.categories.length
)
  throw new Error('Duplicate menu IDs');
console.log(
  `Built ${pages.length} pages with ${assets.size} referenced media assets. PHP service and runtime dependencies included.`,
);
