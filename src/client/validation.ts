export type FieldName = 'name' | 'email' | 'phone' | 'event_date' | 'event_type' | 'message';
export const fieldNames: FieldName[] = [
  'name',
  'email',
  'phone',
  'event_date',
  'event_type',
  'message',
];
export type Inquiry = Record<FieldName, string>;
export type Errors = Partial<Record<FieldName, string>>;
export function easternToday(date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export function validateInquiry(
  data: Inquiry,
  eventTypes: string[],
  today = easternToday(),
): Errors {
  const errors: Errors = {};
  if (data.name.trim().length < 2 || data.name.length > 120)
    errors.name = 'Enter your name (2–120 characters).';
  if (data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.email = 'Enter a valid email address.';
  const digits = data.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15 || data.phone.length > 40)
    errors.phone = 'Enter a phone number with 10–15 digits.';
  if (!eventTypes.includes(data.event_type)) errors.event_type = 'Choose an event type.';
  const parsed = new Date(`${data.event_date}T12:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data.event_date) ||
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== data.event_date ||
    data.event_date < today
  )
    errors.event_date = 'Choose a valid date on or after today (Eastern time).';
  if (data.message.trim().length < 10 || data.message.length > 2000)
    errors.message = 'Share 10–2,000 characters about your event.';
  if ((data.message.match(/https?:\/\/|www\./gi) || []).length > 4)
    errors.message = 'Please include no more than four links.';
  return errors;
}
