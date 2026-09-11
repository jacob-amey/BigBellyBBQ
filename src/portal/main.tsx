import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { request, type User } from './api';
import { Login } from './Login';
import { Detail } from './Detail';
import { Inbox } from './Inbox';
import './portal.css';

// Stable callback prevents list/detail effects from restarting on unrelated renders.
function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [revision, setRevision] = useState(0);
  const [retry, setRetry] = useState(0);
  const [expire] = useState(() => () => {
    setUser(null);
    setSelected(null);
    setError('Your session ended. Sign in again to continue.');
  });
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    request<{ user: User | null }>('session', undefined, controller.signal)
      .then((data) => setUser(data.user))
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retry]);
  async function logout() {
    if (
      selected &&
      !window.confirm('Sign out? Any unsaved changes to this inquiry will be discarded.')
    )
      return;
    try {
      await request('logout', {});
      setUser(null);
      setSelected(null);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  if (loading)
    return (
      <div className="wrap portal-empty" role="status">
        Opening the staff portal…
      </div>
    );
  return (
    <>
      {error && (
        <div className="wrap portal-alert" role="alert">
          <p>{error}</p>
          <button className="text-button" onClick={() => setRetry(retry + 1)}>
            Reconnect
          </button>
        </div>
      )}
      {user ? (
        <div className="wrap portal-workspace">
          <div className="portal-account">
            <p>
              <strong>Staff workspace</strong>
              <span>{user.name}</span>
            </p>
            <button className="text-button" onClick={logout}>
              Sign out
            </button>
          </div>
          {selected ? (
            <Detail
              key={selected}
              id={selected}
              onBack={() => setSelected(null)}
              onUpdated={() => setRevision((r) => r + 1)}
              onExpired={expire}
            />
          ) : (
            <Inbox onOpen={setSelected} onExpired={expire} revision={revision} />
          )}
        </div>
      ) : (
        <Login
          onLogin={(user) => {
            setError('');
            setUser(user);
          }}
        />
      )}
    </>
  );
}
createRoot(document.getElementById('portal-root')!).render(<App />);
