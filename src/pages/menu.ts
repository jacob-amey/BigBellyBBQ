import menuData from '../data/menu.json' with { type: 'json' };
import { button, cta, escape } from '../components/layout.js';
export function menu(): string {
  return `<section class="page-intro wrap">
<p class="eyebrow">The Big Belly menu</p>
<div class="intro-row">
<h1>The catering menu.
</h1>
<div>
<p>Oak, hickory, wild cherry. Our meats take their time over real hardwood. Pick your favorites. We’ll help you build the spread.</p>
<p class="small">Menus are tailored to your event. Call or send an inquiry for current pricing.</p>${button('contact.html', 'Ask about your menu')}</div>
</div>
</section>
 <div class="wrap menu-layout">
<aside class="menu-sidebar">
<p class="eyebrow">From the pit</p>
<nav aria-label="Jump to menu category">${menuData.categories.map((c) => `<a href="#${c.id}">${escape(c.name)}</a>`).join('')}</nav>
<a class="text-link" href="#printed-menu">Printed menu ↓</a>
</aside>
<div class="menu-sections">${menuData.categories
    .map(
      (c, i) => `<section class="menu-category" id="${c.id}">
<div class="menu-number">${String(i + 1).padStart(2, '0')}</div>
<div>
<h2>${escape(c.name)}</h2>${c.description ? `<p>${escape(c.description)}</p>` : ''}${c.items.length ? `<ul class="${c.id === 'sides' ? 'side-list' : 'item-notes'}">${c.items.map((item) => `<li>${escape(item.name)}${'bullets' in item && item.bullets ? `<span>${item.bullets.map(escape).join(' · ')}</span>` : ''}</li>`).join('')}</ul>` : ''}</div>
</section>`,
    )
    .join('')}</div>
</div>
 <section id="printed-menu" class="section wrap">
<details class="printed-menu">
<summary>
<span>Prefer the printed menu?</span>
<span class="small">View the original menu +</span>
</summary>
<div class="printed-menu-body">
<p>This is the original printed menu. Please confirm current pricing and availability when booking.</p>
<img src="images/menu/bbqmenu-1600.webp" width="1600" height="2070" loading="lazy" alt="Original Big Belly BBQ printed catering menu">${button('bbqmenu.png', 'Download original PNG (12.2 MB)', true).replace('href="bbqmenu.png"', 'href="bbqmenu.png" download="big-belly-bbq-menu.png"')}</div>
</details>
</section>${cta()}`;
}
