import { button, image } from '../components/layout.js';
export function home(): string {
  return `<section class="home-hero wrap">
<div class="hero-copy">
<p class="eyebrow">Wood-smoked barbecue · Western New York</p>
<h1>Good barbecue.<br><span>Good company.</span>
</h1>
<p class="hero-intro">Hickory-smoked ribs. Chicken off the grill. Homemade sides worth a second helping. Pete and the Big Belly crew bring the whole spread to you.</p>
<div class="actions">${button('menu.html', 'Explore the menu')}${button('contact.html', 'Book catering', true)}</div>
<div class="hero-note">
<span class="rule">
</span>From Lake View to your table. Led by Pit Master Pete.</div>
</div>
<figure class="hero-photo">${image('images/gallery/img_0796-1200.webp', 'Pit Master Pete beside a Big Belly BBQ buffet at a catered event', 'fetchpriority="high"')}<figcaption>
<span>Pete, ready to serve.</span>
<a href="gallery.html">Our photo album <span aria-hidden="true">↗</span></a>
</figcaption>

</figure>
</section>
 <section class="section wrap">
<div class="section-heading">
<div>
<p class="eyebrow">On the menu</p>
<h2>A few favorites from the pit.</h2>
</div>
<a class="text-link" href="menu.html">The full menu <span aria-hidden="true">↗</span>
</a>
</div>
<div class="menu-preview">
<a class="menu-feature" href="menu.html#ribs">${image('images/gallery/img_0801-700.webp', 'Tray of smoked ribs')}<div>
<span class="eyebrow">From the smoker</span>
<h3>Hickory-smoked ribs</h3>
<p>Dry rubbed. Lightly sauced. Slow roasted.</p>
</div>
</a>
<a class="menu-feature" href="menu.html#chicken">${image('images/gallery/img_0803-700.webp', 'Wood-grilled chicken in a catering tray')}<div>
<span class="eyebrow">Off the grill</span>
<h3>Wood-grilled chicken</h3>
<p>Never frozen. Individually spiced.</p>
</div>
</a>
<a class="menu-feature" href="menu.html#sides">${image('images/gallery/img_0179-700.webp', 'Salt potatoes prepared for catering')}<div>
<span class="eyebrow">On the side</span>
<h3>Homemade favorites</h3>
<p>From salt potatoes to mac & three cheese.</p>
</div>
</a>
</div>
</section>
 <section class="section wrap">
<div class="section-heading">
<div>
<p class="eyebrow">Catering & food truck service</p>
<h2>Good food, wherever you gather.</h2>
</div>
<p class="measure">From an office lunch to a festival crowd, we’ll help you choose the menu and service that fit.</p>
</div>
<div class="service-rows">${[
    ['01', 'Corporate catering', 'Office lunches, employee celebrations, and client events.'],
    ['02', 'Weddings & private parties', 'Big milestones and the people who make them matter.'],
    [
      '03',
      'Food truck & community events',
      'Festivals, fundraisers, schools, and local organizations.',
    ],
  ]
    .map(
      ([n, t, d]) => `<a href="catering.html" class="service-row">
<span class="eyebrow">${n}</span>
<h3>${t}</h3>
<p>${d}</p>
<span class="row-arrow" aria-hidden="true">↗</span>
</a>`,
    )
    .join('')}</div>
</section>`;
}
