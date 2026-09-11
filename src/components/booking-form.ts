import { site } from '../data/site.js';
import { escape } from './layout.js';
export function bookingForm(): string {
  const field = (id: string, label: string, type: string, attrs: string) => `<div class="field">
<label for="${id}">${label} <span aria-hidden="true">*</span>
</label>
<input type="${type}" id="${id}" name="${id}" ${attrs} required aria-describedby="${id}-error">
<span class="field-error" id="${id}-error">
</span>
</div>`;
  return `<form id="booking-form" action="form-handler.php" method="post">
<div class="honeypot" aria-hidden="true">
<label for="website">Leave this empty</label>
<input id="website" name="website" tabindex="-1" autocomplete="off">
</div>
<input type="hidden" name="form_loaded_at" id="form_loaded_at">
<div class="form-row">${field('name', 'Your name', 'text', 'autocomplete="name" minlength="2" maxlength="120"')}${field('email', 'Email address', 'email', 'autocomplete="email" maxlength="254"')}</div>
<div class="form-row">${field('phone', 'Phone number', 'tel', 'autocomplete="tel" maxlength="40"')}${field('event_date', 'Event date', 'date', '')}</div>
<div class="field">
<label for="event_type">What are you planning? <span aria-hidden="true">*</span>
</label>
<select id="event_type" name="event_type" required aria-describedby="event_type-error">
<option value="">Choose your event type</option>${site.eventTypes.map((t) => `<option>${escape(t)}</option>`).join('')}</select>
<span class="field-error" id="event_type-error">
</span>
</div>
<div class="field">
<label for="message">Tell us about your event <span aria-hidden="true">*</span>
</label>
<p class="field-help" id="message-help">Include your guest count, location, service style, and any menu ideas.</p>
<textarea id="message" name="message" rows="5" minlength="10" maxlength="2000" required aria-describedby="message-help message-error">
</textarea>
<span class="field-error" id="message-error">
</span>
</div>
<div id="form-status" role="status" aria-live="polite" tabindex="-1">
</div>
<button class="button" type="submit">Send booking inquiry <span aria-hidden="true">↗</span>
</button>
<p class="small form-privacy">We’ll use these details to respond to your inquiry. Sending this form does not reserve a date.</p>
</form>`;
}
