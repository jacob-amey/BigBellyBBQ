import { useEffect, useState } from 'react';
import { dateLabel, request, statuses, type Summary } from './api';

export function Inbox({
  onOpen,
  onExpired,
  revision,
}: {
  onOpen: (id: number) => void;
  onExpired: () => void;
  revision: number;
}) {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Summary[]>([]);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError('');
    request<{ items: Summary[]; total: number }>(
      `inquiries&${new URLSearchParams({ status, q: query, page: String(page) })}`,
      undefined,
      controller.signal,
    )
      .then((data) => {
        setItems(data.items);
        setTotal(data.total);
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setError(e.message);
          if (e.status === 401) onExpired();
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [status, query, page, revision, reload, onExpired]);
  return (
    <section aria-labelledby="inbox-title">
      <div className="inbox-heading">
        <div>
          <p className="eyebrow">From first hello to firing up the grill</p>
          <h1 id="inbox-title">Catering inquiries.</h1>
        </div>
        <button className="text-button" onClick={() => setReload(reload + 1)} disabled={busy}>
          Refresh ↻
        </button>
      </div>
      <form
        className="inbox-filters"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setQuery(search.trim());
        }}
      >
        <div>
          <label htmlFor="inbox-search">Search inquiries</label>
          <div className="search-control">
            <input
              id="inbox-search"
              type="search"
              placeholder="Name, email, or event type"
              maxLength={100}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="button secondary">Search</button>
          </div>
        </div>
        <div>
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">All inquiries</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value[0]!.toUpperCase() + value.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </form>
      {error ? (
        <p className="portal-alert" role="alert">
          {error}
        </p>
      ) : busy ? (
        <p className="portal-empty" role="status">
          Loading inquiries…
        </p>
      ) : (
        <>
          <p className="inbox-count" role="status">
            {total} {total === 1 ? 'inquiry' : 'inquiries'}
            {query ? ` matching “${query}”` : ''}
          </p>
          {!items.length ? (
            <div className="portal-empty">
              <h2>
                {status || query ? 'No matching inquiries.' : 'Ready for the next gathering.'}
              </h2>
              <p>
                {status || query
                  ? 'Try another search or choose a different status.'
                  : 'New requests from the event form will appear here.'}
              </p>
              {(status || query) && (
                <button
                  className="text-button"
                  onClick={() => {
                    setStatus('');
                    setSearch('');
                    setQuery('');
                    setPage(1);
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <ul className="inquiry-list">
              {items.map((item) => (
                <li key={item.id}>
                  <button onClick={() => onOpen(item.id)}>
                    <span className="inquiry-list-date">
                      {dateLabel(item.event_date)}
                      <small>Event date</small>
                    </span>
                    <span className="inquiry-list-name">
                      <strong>{item.name}</strong>
                      <small>
                        {item.event_type} · #{item.id}
                      </small>
                    </span>
                    <span className={`status-tag status-${item.status}`}>{item.status}</span>
                    <span className="inquiry-list-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {total > 20 && (
            <nav className="pagination" aria-label="Inquiry pages">
              <button
                className="text-button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                ← Previous
              </button>
              <span>
                Page {page} of {Math.ceil(total / 20)}
              </span>
              <button
                className="text-button"
                disabled={page * 20 >= total}
                onClick={() => setPage(page + 1)}
              >
                Next →
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
