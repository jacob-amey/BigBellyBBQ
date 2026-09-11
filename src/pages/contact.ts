import { site } from '../data/site.js';
import { button } from '../components/layout.js';
import { bookingForm } from '../components/booking-form.js';
export function contact(): string {
  return `<section class="wrap contact-layout">
<div class="contact-intro">
<p class="eyebrow">Let’s plan your event</p>
<h1>Let’s plan<br>your event.
</h1>
<p class="spaced">Tell us what you have in mind. Pete and the team will follow up with availability and a menu that fits.</p>
<dl class="contact-details">
<div>
<dt>Give us a call</dt>
<dd>
<a href="${site.phoneHref}">${site.phone}</a>
</dd>
</div>
<div>
<dt>Send an email</dt>
<dd>
<a href="mailto:${site.email}">${site.email}</a>
</dd>
</div>
<div>
<dt>Where we go</dt>
<dd>Western New York<br>
<span>Lake View, Hamburg, Orchard Park, and nearby communities. We come to you.</span>
</dd>
</div>
</dl>
<p class="small">Typical response: 1–2 business days.<br>For time-sensitive plans, please call.</p>
</div>
<section class="form-shell" aria-labelledby="booking-form-heading">
<p class="eyebrow">Start the conversation</p>
<h2 id="booking-form-heading">Tell us about your day.</h2>
<p class="small form-instructions">All fields are required.</p>${bookingForm()}</section>
</section>`;
}
export function thankYou(): string {
  return `<section class="wrap confirmation section">
<p class="eyebrow">Thank you for getting in touch</p>
<h1>Thank you.<br><span>We’ll be in touch.</span>
</h1>
<p>If you’ve just submitted your inquiry, it has been received for follow-up. Pete and the team will follow up about availability and your menu.</p>
<p>Your event date is not reserved until confirmed directly with Big Belly BBQ. If you haven’t heard back within 1–2 business days, call <a href="${site.phoneHref}">${site.phone}</a>.</p>
<div class="actions">${button('menu.html', 'Explore the menu')}${button('index.html', 'Back to home', true)}</div>
</section>`;
}
export function notFound(): string {
  return `<section class="wrap confirmation section">
<p class="eyebrow">404 / A wrong turn</p>
<h1>A little off track.<br><span>Let’s head back.</span>
</h1>
<p>We couldn’t find that page. Head back to the menu, or get in touch to plan your event.</p>
<div class="actions">${button('/menu.html', 'Find the menu')}${button('/index.html', 'Back to home', true)}</div>
</section>`;
}
