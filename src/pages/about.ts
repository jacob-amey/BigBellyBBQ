import data from '../data/services.json' with { type: 'json' };
import { button, image, escape } from '../components/layout.js';
export function about(): string {
  return `<section class="page-intro wrap">
<p class="eyebrow">The story behind the smoke</p>
<div class="intro-row">
<h1>Meet Pit Master Pete.
</h1>
<div>
<p>Good barbecue takes patience, a feel for the fire, and someone who cares about every plate. For Big Belly BBQ, that someone is Pit Master Pete.</p>
<p class="small">Competition roots. Western New York hospitality.</p>
</div>
</div>
</section>
<section class="wrap split about-feature">
<figure>${image('images/hero/about-hero-1600.webp', 'Pit Master Pete at the grill beside the Big Belly BBQ truck', 'fetchpriority="high"')}<figcaption>PIT MASTER PETE / BIG BELLY BBQ</figcaption>
</figure>
<div>
<p class="eyebrow">Meet Pete</p>
<h2>At home<br>by the fire.</h2>
<p class="spaced">Pete brings decades of barbecue experience to your event. Big Belly BBQ’s story reaches back to competition wins beginning in 1981, with a love of slow-smoked meats that carries into every gathering.</p>
<p>From smaller events needing around 20 chicken halves to gatherings of up to 1,000 guests, the focus stays the same: food quality, careful timing, and dependable service.</p>${button('contact.html', 'Plan an event with Pete')}</div>
</section>
 <section class="section wrap">
<div class="section-heading">
<div>
<p class="eyebrow">From the competition circuit</p>
<h2>A history at the pit.</h2>
</div>
<p class="measure">A few highlights from Big Belly BBQ’s award history.</p>
</div>
<div class="awards">${data.awards
    .map(
      (a) => `<article>
<h3>${escape(a.event)}</h3>
<p>${escape(a.details)}</p>
</article>`,
    )
    .join('')}</div>
</section>
`;
}
