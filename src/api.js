export async function api(url, { method = 'GET', body } = {}) {
  const form = body instanceof FormData;
  const res = await fetch(`/api${url}`, {
    method,
    headers: { 'X-Requested-With': 'whatsoft', ...(body && !form ? { 'Content-Type': 'application/json' } : {}) },
    body: form ? body : body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !url.startsWith('/auth/')) window.dispatchEvent(new Event('signed-out'));
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

// Editable links must never become javascript: URLs.
export const safeLink = (v) => (/^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(v || '') ? v : '#');
export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
