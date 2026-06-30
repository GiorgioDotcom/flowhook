import { useEffect, useState } from 'react';
import './App.css';
import {
  API_BASE,
  addForward,
  createEndpoint,
  deleteEndpoint,
  deleteForward,
  getEndpoint,
  listEndpoints,
  listEvents,
  sendTest,
  toggleForward,
  type DeliveryStatus,
  type Endpoint,
  type WebhookEvent,
} from './api';

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="ghost"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1200);
      }}
    >
      {done ? 'Copied ✓' : 'Copy'}
    </button>
  );
}

function Badge({ status, code }: { status: DeliveryStatus; code: number | null }) {
  return (
    <span className={`badge badge-${status}`}>
      {status}
      {code != null ? ` · ${code}` : ''}
    </span>
  );
}

function Sidebar({
  endpoints,
  selectedId,
  onSelect,
  onCreate,
}: {
  endpoints: Endpoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string) => void;
}) {
  const [name, setName] = useState('');
  return (
    <aside className="sidebar">
      <div className="new-endpoint">
        <input
          className="input"
          placeholder="New endpoint name…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && name.trim()) {
              onCreate(name.trim());
              setName('');
            }
          }}
        />
        <button
          className="primary"
          disabled={!name.trim()}
          onClick={() => {
            onCreate(name.trim());
            setName('');
          }}
        >
          +
        </button>
      </div>
      <ul className="endpoint-list">
        {endpoints.map((e) => (
          <li
            key={e.id}
            className={e.id === selectedId ? 'active' : ''}
            onClick={() => onSelect(e.id)}
          >
            <span className="dot" data-active={e.active} />
            {e.name}
          </li>
        ))}
        {endpoints.length === 0 && <li className="muted">No endpoints yet.</li>}
      </ul>
    </aside>
  );
}

function AddForwardForm({
  endpointId,
  onAdded,
}: {
  endpointId: string;
  onAdded: () => void;
}) {
  const [name, setName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [transform, setTransform] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    let parsed: Record<string, string> | undefined;
    if (transform.trim()) {
      try {
        parsed = JSON.parse(transform);
      } catch {
        setError('Transform must be valid JSON, e.g. {"repo":"repository.name"}');
        return;
      }
    }
    try {
      await addForward(endpointId, { name, targetUrl, transform: parsed });
      setName('');
      setTargetUrl('');
      setTransform('');
      onAdded();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="add-forward">
      <div className="row">
        <input
          className="input"
          placeholder="Forward name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="input grow"
          placeholder="https://target.example.com/webhook"
          value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
        />
      </div>
      <input
        className="input"
        placeholder='Optional transform JSON, e.g. {"repo":"repository.name"}'
        value={transform}
        onChange={(e) => setTransform(e.target.value)}
      />
      {error && <div className="error">{error}</div>}
      <button
        className="primary"
        disabled={!name.trim() || !targetUrl.trim()}
        onClick={submit}
      >
        Add forward
      </button>
    </div>
  );
}

function EndpointDetail({
  endpoint,
  events,
  onChanged,
}: {
  endpoint: Endpoint;
  events: WebhookEvent[];
  onChanged: () => void;
}) {
  const hookUrl = `${API_BASE}/hooks/${endpoint.slug}`;

  async function test() {
    await sendTest(endpoint.slug, {
      repository: { name: 'demo-repo' },
      pusher: { name: 'tester' },
      sentAt: new Date().toISOString(),
    });
    setTimeout(onChanged, 600);
  }

  return (
    <section className="detail">
      <div className="detail-head">
        <h2>{endpoint.name}</h2>
        <button
          className="danger"
          onClick={async () => {
            if (confirm(`Delete endpoint "${endpoint.name}"?`)) {
              await deleteEndpoint(endpoint.id);
              onChanged();
            }
          }}
        >
          Delete
        </button>
      </div>

      <div className="hook-url">
        <code>POST {hookUrl}</code>
        <Copy text={hookUrl} />
        <button className="ghost" onClick={test}>
          Send test event
        </button>
      </div>

      <h3>Forwards</h3>
      <div className="forwards">
        {(endpoint.forwards ?? []).map((f) => (
          <div key={f.id} className="forward">
            <div className="forward-main">
              <strong>{f.name}</strong>
              <span className="muted mono">
                {f.method} → {f.targetUrl}
              </span>
              {f.transform && (
                <span className="transform">
                  transform: {Object.keys(f.transform).join(', ')}
                </span>
              )}
            </div>
            <div className="forward-actions">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={f.active}
                  onChange={async (e) => {
                    await toggleForward(f.id, e.target.checked);
                    onChanged();
                  }}
                />
                {f.active ? 'on' : 'off'}
              </label>
              <button
                className="ghost"
                onClick={async () => {
                  await deleteForward(f.id);
                  onChanged();
                }}
              >
                ✕
              </button>
            </div>
          </div>
        ))}
        {(endpoint.forwards ?? []).length === 0 && (
          <div className="muted">No forwards. Add one below.</div>
        )}
      </div>
      <AddForwardForm endpointId={endpoint.id} onAdded={onChanged} />

      <h3>Recent events</h3>
      <div className="events">
        {events.map((ev) => (
          <div key={ev.id} className="event">
            <div className="event-head">
              <span className="muted">
                {new Date(ev.receivedAt).toLocaleString()}
              </span>
              <div className="badges">
                {ev.deliveries.map((d) => (
                  <Badge key={d.id} status={d.status} code={d.httpStatus} />
                ))}
                {ev.deliveries.length === 0 && (
                  <span className="muted">no forwards</span>
                )}
              </div>
            </div>
            <details>
              <summary>payload</summary>
              <pre>{JSON.stringify(ev.payload, null, 2)}</pre>
            </details>
          </div>
        ))}
        {events.length === 0 && (
          <div className="muted">
            No events yet. Hit the URL above or click “Send test event”.
          </div>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Endpoint | null>(null);
  const [events, setEvents] = useState<WebhookEvent[]>([]);

  function refreshList() {
    listEndpoints().then(setEndpoints).catch(() => {});
  }

  function loadSelected(id: string) {
    getEndpoint(id).then(setSelected).catch(() => setSelected(null));
    listEvents(id).then(setEvents).catch(() => setEvents([]));
  }

  useEffect(refreshList, []);
  useEffect(() => {
    if (selectedId) loadSelected(selectedId);
    else setSelected(null);
  }, [selectedId]);

  return (
    <div className="app">
      <header className="topbar">
        <h1>Flowhook</h1>
        <span className="tagline">webhook automation hub</span>
      </header>
      <div className="layout">
        <Sidebar
          endpoints={endpoints}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onCreate={async (name) => {
            const ep = await createEndpoint(name);
            refreshList();
            setSelectedId(ep.id);
          }}
        />
        <main className="content">
          {selected ? (
            <EndpointDetail
              endpoint={selected}
              events={events}
              onChanged={() => {
                refreshList();
                if (selectedId) loadSelected(selectedId);
              }}
            />
          ) : (
            <div className="placeholder">
              Select or create an endpoint to get started.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
