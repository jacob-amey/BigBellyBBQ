import data from '../data/services.json' with { type: 'json' };
import { button, cta, image, escape } from '../components/layout.js';
export function catering(): string {
  return `<section class="page-intro wrap">
<p class="eyebrow">Catering & food truck service</p>
<div class="intro-row">
<h1>Catering, with<br>the whole crew.
</h1>
<div>
<p>Bring your people together. We’ll bring wood-smoked meats, homemade sides, and a service plan that works for your day.</p>${button('contact.html', 'Check your date')}</div>
</div>
</section>
<figure class="wide-photo wrap">${image('images/attachments/gallery-img-0790-1200.webp', 'Guests being served at an outdoor Big Belly BBQ event', 'fetchpriority="high"')}<figcaption>FULL-SERVICE CATERING / WESTERN NEW YORK</figcaption>
</figure>
 <section class="section wrap">
<p class="eyebrow">Find your fit</p>
<h2>A service for every gathering.</h2>
<div class="catering-services">${data.service_types
    .map(
      (s, i) => `<article class="catering-row">
<span class="eyebrow">0${i + 1}</span>
<h3>${escape(s.title)}</h3>
<div>
<p>${escape(s.description)}</p>
<p class="small">
<strong>Made for:</strong> ${escape(s.best_for)}</p>
</div>
</article>`,
    )
    .join('')}<article class="catering-row">
<span class="eyebrow">04</span>
<h3>Food Truck Service</h3>
<div>
<p>Bring the Big Belly BBQ truck to festivals, school functions, fundraisers, and public events.</p>
<p class="small">Tell us about your site and guest count so we can plan the setup together.</p>
</div>
</article>
</div>
</section>
 <section class="section dark-section">
<div class="wrap split">
<div>
<p class="eyebrow">The spread</p>
<h2>Build a spread<br>everyone can share.</h2>
<p class="spaced">Build around a favorite, or mix it up. Ask us about these specialties when planning your menu.</p>
<ul class="specialties">${data.specialties.map((s) => `<li>${escape(s)}</li>`).join('')}</ul>${button('menu.html', 'Explore the menu', true)}</div>
<figure>${image('images/attachments/gallery-img-0799-1200.webp', 'A buffet with barbecue meats and sides set for an event')}<figcaption>A BIG BELLY BBQ CATERING SPREAD</figcaption>
</figure>
</div>
</section>
 <section class="section wrap">
<div class="section-heading">
<div>
<p class="eyebrow">From first hello to the last plate</p>
<h2>Let’s make a plan.</h2>
</div>
<p class="measure">${escape(data.service_area)}</p>
</div>
<ol class="process">${data.process
    .map(
      (s) => `<li>
<span class="process-number">0${s.step}</span>
<p>${escape(s.text)}</p>
</li>`,
    )
    .join('')}</ol>
<p class="small spaced">Sending an inquiry starts the conversation. Your date is confirmed directly with the team.</p>
</section>${cta()}`;
}
