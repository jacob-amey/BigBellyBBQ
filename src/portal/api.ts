export type User = { name: string; email: string };
export const statuses = ['new', 'contacted', 'booked', 'closed'] as const;
export type Status = (typeof statuses)[number];
export type Inquiry = {
  id: number;
  name: string;
  email: string;
  phone: string;
  event_date: string;
  event_type: string;
  message: string;
  status: Status;
  notes: string;
  version: number;
  email_status: 'pending' | 'sent' | 'failed';
  created_at: string;
};
export type Summary = Pick<
  Inquiry,
  'id' | 'name' | 'event_date' | 'event_type' | 'status' | 'email_status' | 'created_at'
>;
export type Activity = { name: string; status: Status; created_at: string };
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
let csrf = '';
export async function request<T>(action: string, data?: object, signal?: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(15000);
  let response: Response;
  try {
    response = await fetch(`portal-api.php?action=${action}`, {
      method: data ? 'POST' : 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: data
        ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }
        : { Accept: 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      'Connection interrupted. Check your connection and reload before trying again; your last change may have reached the server.',
      0,
    );
  }
  const payload = await response.json().catch(() => ({
    message: 'The server returned an unexpected response. Please try again later.',
  }));
  if (typeof payload.csrf === 'string') csrf = payload.csrf;
  if (!response.ok) {
    const reference = response.headers.get('X-Request-ID') || '';
    const suffix =
      response.status >= 500 && /^[a-f0-9]{32}$/.test(reference)
        ? ` Support reference: ${reference}.`
        : '';
    throw new ApiError(
      (payload.message || 'Something went wrong. Please try again.') + suffix,
      response.status,
    );
  }
  return payload as T;
}
export const dateLabel = (value: string): string =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value.slice(0, 10)}T12:00:00Z`));
