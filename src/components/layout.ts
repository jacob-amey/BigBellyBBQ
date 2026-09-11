import { existsSync } from 'node:fs';
import { site } from '../data/site.js';
export const escape = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
export function image(src: string, alt: string, options = ''): string {
  const small = src.replace('-1200.', '-700.').replace('-1600.', '-960.');
  const width = /-(\d+)\./.exec(src)?.[1] || '1200';
  const smallWidth = /-(\d+)\./.exec(small)?.[1] || width;
  const responsive = small !== src && existsSync(`public/${small}`);
  const sizes = '(max-width: 700px) calc(100vw - 40px), 50vw';
  const avif = src.replace(/\.webp$/, '.avif');
  const smallAvif = small.replace(/\.webp$/, '.avif');
  const avifSource =
    avif !== src && existsSync(`public/${avif}`)
      ? `<source type="image/avif" srcset="${responsive && existsSync(`public/${smallAvif}`) ? `${smallAvif} ${smallWidth}w, ` : ''}${avif} ${width}w" sizes="${sizes}">`
      : '';
  return `<picture>${avifSource}<img src="${escape(src)}" ${responsive ? `srcset="${small} ${smallWidth}w, ${src} ${width}w" sizes="${sizes}"` : ''} alt="${escape(alt)}" width="1200" height="900" decoding="async" ${options || 'loading="lazy"'}>
</picture>`;
}
export const button = (
  href: string,
  text: string,
  secondary = false,
) => `<a class="button${secondary ? ' secondary' : ''}" href="${escape(href)}">${text}<span aria-hidden="true">↗</span>
</a>`;
export const cta = () => `<section class="booking-band">
<div class="wrap booking-inner">
<div>
<p class="eyebrow">Leave the cooking to us.</p>
<h2>Bring Big Belly<br>to your next event.</h2>
</div>
<div>
<p>Tell us where, when, and how many. We’ll help with the menu.</p>${button('contact.html', 'Let’s plan your event')}<a class="call-link" href="${site.phoneHref}">Or call ${site.phone}</a>
</div>
</div>
</section>`;
const links = [
  ['index.html', 'Home'],
  ['menu.html', 'Menu'],
  ['catering.html', 'Catering'],
  ['gallery.html', 'Gallery'],
  ['about.html', 'Our story'],
  ['contact.html', 'Contact'],
];
export function layout(page: string, title: string, description: string, content: string): string {
  const path = page === 'index' ? '/' : `/${page}.html`;
  const url = site.origin + path;
  const renderNav = (items: string[][]) =>
    items
      .map(
        ([href, label]) =>
          `<a href="${href}"${href === page + '.html' ? ' aria-current="page"' : ''}>${label}</a>`,
      )
      .join('');
  // The logo is the home control; keeping Home out of the primary menu leaves
  // room for the service links and booking action. The footer keeps the full
  // sitemap for visitors who prefer a traditional text link.
  const nav = renderNav(links.slice(1));
  const footerNav = renderNav(links);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.legalName,
    url: site.origin,
    telephone: '+1-716-628-8234',
    email: site.email,
    areaServed: site.area,
    description: 'Barbecue catering and food truck service',
    image: site.origin + '/assets/images/optimized/brand/og-1200x630.jpg',
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} | Big Belly BBQ</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#faf7f0">
<meta name="robots" content="${['thank-you', '404', 'portal'].includes(page) ? 'noindex,follow' : 'index,follow'}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${escape(title)} | Big Belly BBQ">
<meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.origin}/assets/images/optimized/brand/og-1200x630.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${site.origin}/assets/images/optimized/brand/og-1200x630.jpg">
<link rel="icon" href="favicon-32x32.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="fonts/fraunces-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/fraunces-latin-600-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/dm-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/dm-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">${page === 'portal' ? '<link rel="stylesheet" href="portal.css"><script type="module" src="portal.js"></script>' : ''}
<link rel="stylesheet" href="css/tailwind.css">
<noscript>
<link rel="stylesheet" href="css/no-js.css">
</noscript>
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
<script type="module" src="js/main.js">
</script>${
    ['contact', 'gallery'].includes(page)
      ? `<script type="module" src="js/${page}.js">
</script>`
      : ''
  }</head>
 <body data-page="${page}">
<a class="skip-link" href="#main-content">Skip to content</a>
<div class="topline">
<div class="wrap">
<span class="topline-location">Western New York <span class="topline-detail">· Catering & food truck service</span></span>
<a class="topline-phone" href="${site.phoneHref}"><span class="topline-call">Let’s plan your gathering</span><span>${site.phone}</span><span aria-hidden="true">↗</span></a>
</div>
</div>
 <header class="site-header">
<div class="wrap header-inner">
<a class="brand" href="index.html">
<img src="images/brand/logo-260.webp" width="52" height="54" alt="">
<span class="brand-lockup"><span class="brand-name">Big Belly <b>BBQ</b></span><span class="brand-tagline">Wood smoke. Homemade sides.</span></span>
</a>
<button class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav" hidden>Menu <span class="menu-glyph" aria-hidden="true"><i></i><i></i></span>
</button>
<nav id="site-nav" aria-label="Main">${nav}<div class="nav-booking"><p>Good food.<br>A gathering to remember.</p><a class="header-book" href="contact.html">Book your event <span aria-hidden="true">↗</span></a></div></nav>
<a class="header-book" href="contact.html">Book your event <span aria-hidden="true">↗</span>
</a>
</div>
</header>
 <main id="main-content" tabindex="-1">${content}</main>
<footer>
<div class="wrap footer-main">
<div>
<a class="footer-brand" href="index.html">BIG BELLY BBQ</a>
<p>Wood smoke. Homemade sides.<br>Western New York hospitality.</p>
</div>
<nav aria-label="Footer">${footerNav}</nav>
<div>
<p class="eyebrow">We come to you.</p>
<a href="${site.phoneHref}">${site.phone}</a>
<br>
<a href="mailto:${site.email}">${site.email}</a>
<p class="small">Lake View · Hamburg · Orchard Park<br>And communities across Western New York</p>
</div>
</div>
<div class="wrap footer-bottom">
<span>© ${new Date().getFullYear()} Big Belly BBQ. All rights reserved.</span>
<a href="portal.html"${page === 'portal' ? ' aria-current="page"' : ''}>Staff sign in ↗</a>
</div>
</footer>
</body>
</html>`;
}
