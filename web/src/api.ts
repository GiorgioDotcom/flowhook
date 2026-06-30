const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3002';
export const API_BASE = BASE;

export type DeliveryStatus = 'pending' | 'success' | 'failed';

export interface Forward {
  id: string;
  name: string;
  targetUrl: string;
  method: string;
  transform: Record<string, string> | null;
  active: boolean;
}

export interface Endpoint {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  createdAt: string;
  forwards?: Forward[];
}

export interface Delivery {
  id: string;
  targetUrl: string;
  status: DeliveryStatus;
  httpStatus: number | null;
  error: string | null;
  responseSnippet: string | null;
  createdAt: string;
}

export interface WebhookEvent {
  id: string;
  payload: unknown;
  headers: Record<string, string>;
  receivedAt: string;
  deliveries: Delivery[];
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = Array.isArray(body.message)
      ? body.message.join(', ')
      : (body.message ?? `Request failed (${res.status})`);
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const json = { 'content-type': 'application/json' };

export const listEndpoints = () =>
  fetch(`${BASE}/api/endpoints`).then((r) => handle<Endpoint[]>(r));

export const createEndpoint = (name: string) =>
  fetch(`${BASE}/api/endpoints`, {
    method: 'POST',
    headers: json,
    body: JSON.stringify({ name }),
  }).then((r) => handle<Endpoint>(r));

export const getEndpoint = (id: string) =>
  fetch(`${BASE}/api/endpoints/${id}`).then((r) => handle<Endpoint>(r));

export const deleteEndpoint = (id: string) =>
  fetch(`${BASE}/api/endpoints/${id}`, { method: 'DELETE' }).then((r) =>
    handle<void>(r),
  );

export const addForward = (
  endpointId: string,
  body: {
    name: string;
    targetUrl: string;
    transform?: Record<string, string>;
  },
) =>
  fetch(`${BASE}/api/endpoints/${endpointId}/forwards`, {
    method: 'POST',
    headers: json,
    body: JSON.stringify(body),
  }).then((r) => handle<Forward>(r));

export const toggleForward = (forwardId: string, active: boolean) =>
  fetch(`${BASE}/api/endpoints/forwards/${forwardId}`, {
    method: 'PATCH',
    headers: json,
    body: JSON.stringify({ active }),
  }).then((r) => handle<Forward>(r));

export const deleteForward = (forwardId: string) =>
  fetch(`${BASE}/api/endpoints/forwards/${forwardId}`, {
    method: 'DELETE',
  }).then((r) => handle<void>(r));

export const listEvents = (endpointId: string) =>
  fetch(`${BASE}/api/endpoints/${endpointId}/events`).then((r) =>
    handle<WebhookEvent[]>(r),
  );

export const sendTest = (slug: string, payload: unknown) =>
  fetch(`${BASE}/hooks/${slug}`, {
    method: 'POST',
    headers: json,
    body: JSON.stringify(payload),
  }).then((r) => handle<{ eventId: string; forwardsTriggered: number }>(r));
