import {
  easternToday,
  fieldNames,
  validateInquiry,
  type Inquiry,
  type Errors,
} from './validation.js';
const form = document.querySelector<HTMLFormElement>('#booking-form');
const status = document.querySelector<HTMLElement>('#form-status');
if (form && status) {
  form.noValidate = true;
  const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const originalButton = button.innerHTML;
  const fields = Object.fromEntries(
    fieldNames.map((name) => [name, form.elements.namedItem(name)]),
  ) as Record<keyof Inquiry, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
  const allowed = Array.from((fields.event_type as HTMLSelectElement).options)
    .map((o) => o.value)
    .filter(Boolean);
  (fields.event_date as HTMLInputElement).min = easternToday();
  const stamp = form.elements.namedItem('form_loaded_at') as HTMLInputElement;
  stamp.value = String(Math.floor(Date.now() / 1000));
  const showErrors = (errors: Errors) => {
    for (const name of fieldNames) {
      const error = errors[name] || '';
      fields[name].setAttribute('aria-invalid', String(Boolean(error)));
      document.getElementById(`${name}-error`)!.textContent = error;
    }
  };
  const setBusy = (busy: boolean) => {
    button.disabled = busy;
    form.setAttribute('aria-busy', String(busy));
    if (busy) button.textContent = 'Sending your inquiry…';
    else button.innerHTML = originalButton;
  };
  const showStatus = (message: string) => {
    status.textContent = message;
  };
  const legacyStatus = new URLSearchParams(location.search).get('status');
  if (legacyStatus)
    showStatus(
      legacyStatus === 'error'
        ? 'Your inquiry could not be sent. Please try again or call 716-628-8234.'
        : 'Please review your details and submit the form below.',
    );
  for (const name of fieldNames)
    fields[name].addEventListener('input', () => {
      fields[name].removeAttribute('aria-invalid');
      document.getElementById(`${name}-error`)!.textContent = '';
    });
  window.addEventListener('pageshow', () => setBusy(false));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const data = Object.fromEntries(fieldNames.map((n) => [n, fields[n].value.trim()])) as Inquiry;
    const errors = validateInquiry(data, allowed);
    showErrors(errors);
    const first = fieldNames.find((n) => errors[n]);
    if (first) {
      showStatus('Please correct the highlighted fields.');
      fields[first].focus();
      return;
    }
    setBusy(true);
    showStatus('Sending your inquiry…');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(20000),
      });
      const result: unknown = await response.json();
      if (!result || typeof result !== 'object' || !('ok' in result))
        throw new Error('Invalid response');
      if (response.ok && result.ok === true) {
        location.assign('thank-you.html');
        return;
      }
      if ('errors' in result && typeof result.errors === 'object' && result.errors)
        showErrors(result.errors as Errors);
      showStatus(
        'message' in result && typeof result.message === 'string'
          ? result.message
          : 'We could not send your inquiry. Please try again or call 716-628-8234.',
      );
      const invalid = fieldNames.find((n) => fields[n].getAttribute('aria-invalid') === 'true');
      if (invalid) fields[invalid].focus();
      else status.focus();
    } catch {
      showStatus(
        'We couldn’t confirm whether your inquiry was sent. Your details are still here. Before trying again, call 716-628-8234 if you want to avoid a duplicate request.',
      );
      status.focus();
    } finally {
      setBusy(false);
    }
  });
}
export {};
