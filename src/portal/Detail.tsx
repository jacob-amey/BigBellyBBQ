import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ApiError,
  dateLabel,
  request,
  statuses,
  type Activity,
  type Inquiry,
  type Status,
} from './api';

export function Detail({
  id,
  onBack,
  onUpdated,
  onExpired,
}: {
  id: number;
  onBack: () => void;
  onUpdated: () => void;
  onExpired: () => void;
}) {
  const [item, setItem] = useState<Inquiry | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [status, setStatus] = useState<Status>('new');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [load, setLoad] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activityFailed, setActivityFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const activityRequest = useRef<AbortController | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    request<{ item: Inquiry; activity: Activity[] }>(
      `inquiry&id=${id}`,
      undefined,
      controller.signal,
    )
      .then((result) => {
        setItem(result.item);
        setStatus(result.item.status);
        setNotes(result.item.notes);
        setActivity(result.activity);
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setError(e.message);
          if (e.status === 401) onExpired();
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
      activityRequest.current?.abort();
    };
  }, [id, load, onExpired]);
  useEffect(() => {
    if (!loading && item) title.current?.focus();
  }, [loading]);
  async function refreshActivity() {
    const controller = new AbortController();
    activityRequest.current = controller;
    setRefreshing(true);
    try {
      const updated = await request<{ activity: Activity[] }>(
        `inquiry&id=${id}`,
        undefined,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setActivity(updated.activity);
      setActivityFailed(false);
    } catch (e) {
      if (controller.signal.aborted) return;
      if (e instanceof ApiError && e.status === 401) onExpired();
      else setActivityFailed(true);
    } finally {
      if (!controller.signal.aborted) setRefreshing(false);
    }
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!item || busy || refreshing) return;
    setActivityFailed(false);
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await request<{ version: number }>('update', {
        id: item.id,
        version: item.version,
        status,
        notes,
      });
      setItem({ ...item, status, notes, version: result.version });
      setMessage('Changes saved.');
      onUpdated();
      await refreshActivity();
    } catch (e) {
      setError((e as Error).message);
      if (e instanceof ApiError && e.status === 401) onExpired();
    } finally {
      setBusy(false);
    }
  }
  const dirty = !!item && (status !== item.status || notes !== item.notes);
  function back() {
    if (!dirty || window.confirm('Leave this inquiry and discard your unsaved changes?')) onBack();
  }
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);
  return (
    <section className="inquiry-detail" aria-busy={busy || loading}>
      <button className="text-button" onClick={back} disabled={busy}>
        ← All inquiries
      </button>
      {loading ? (
        <p role="status" className="portal-empty">
          Loading inquiry…
        </p>
      ) : (
        item && (
          <>
            <div className="detail-heading">
              <div>
                <p className="eyebrow">
                  Inquiry #{item.id} · {item.event_type}
                </p>
                <h1 ref={title} tabIndex={-1}>
                  {item.name}
                </h1>
              </div>
              <span className={`status-tag status-${item.status}`}>{item.status}</span>
            </div>
            <div className="detail-columns">
              <div>
                <dl className="inquiry-facts">
                  <div>
                    <dt>Event date</dt>
                    <dd>{dateLabel(item.event_date)}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${item.email}`}>{item.email}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>
                      <a href={`tel:${item.phone.replace(/[^+\d]/g, '')}`}>{item.phone}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>Received</dt>
                    <dd>{dateLabel(item.created_at)}</dd>
                  </div>
                </dl>
                <h3>The event details</h3>
                <p className="inquiry-message">{item.message}</p>
                {item.email_status !== 'sent' && (
                  <p className="portal-alert">
                    The inquiry is saved here. Its email notification{' '}
                    {item.email_status === 'failed'
                      ? 'could not be sent'
                      : 'has not been confirmed'}
                    . Follow up directly with the customer.
                  </p>
                )}
                <section className="activity">
                  <h3>Recent activity</h3>
                  {activity.length ? (
                    <ol>
                      {activity.map((entry, index) => (
                        <li key={index}>
                          <strong>{entry.name}</strong> saved as <span>{entry.status}</span>
                          <time>{dateLabel(entry.created_at)}</time>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="small">No staff updates yet.</p>
                  )}
                </section>
              </div>
              <form className="inquiry-edit" onSubmit={save}>
                <p className="eyebrow">Next steps</p>
                <label htmlFor="inquiry-status">Inquiry status</label>
                <select
                  id="inquiry-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Status)}
                >
                  {statuses.map((value) => (
                    <option key={value} value={value}>
                      {value[0]!.toUpperCase() + value.slice(1)}
                    </option>
                  ))}
                </select>
                <p className="small">
                  “Booked” is an internal record. Confirm arrangements directly with the customer.
                </p>
                <label htmlFor="staff-notes">Private staff notes</label>
                <textarea
                  id="staff-notes"
                  rows={7}
                  maxLength={4000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <p className="small">
                  {notes.length.toLocaleString()} / 4,000 characters. Visible to staff only.
                </p>
                <button className="button" disabled={busy || refreshing || !dirty}>
                  {busy ? 'Saving…' : 'Save changes'}
                </button>
                <p className="save-message" role="status">
                  {activityFailed ? 'Changes saved. Activity could not refresh.' : message}
                </p>
                {activityFailed && (
                  <button type="button" disabled={refreshing} onClick={refreshActivity}>
                    Retry activity
                  </button>
                )}
              </form>
            </div>
          </>
        )
      )}
      {error && (
        <div className="portal-alert" role="alert">
          <p>{error}</p>
          <button
            className="text-button"
            disabled={busy}
            onClick={() => {
              if (
                !dirty ||
                window.confirm(
                  'Reload and discard your unsaved draft? Copy your notes first if you need them.',
                )
              ) {
                setMessage('');
                setLoad(load + 1);
              }
            }}
          >
            Reload inquiry
          </button>
        </div>
      )}
    </section>
  );
}
