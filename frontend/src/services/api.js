const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json') || contentType.includes('+json');

  let payload = null;
  if (isJson) {
    try {
      payload = await response.json();
    } catch {
      if (response.ok) {
        throw new Error('Respons server bukan JSON yang valid.');
      }
      payload = null;
    }
  } else if (response.ok) {
    throw new Error('Respons server tidak valid (bukan JSON).');
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request gagal (${response.status})`);
    error.status = response.status;
    throw error;
  }

  if (payload === null) {
    throw new Error('Respons server kosong atau tidak valid.');
  }

  return payload?.data ?? payload;
}

export const createPoll = (body) =>
  request('/polls', { method: 'POST', body: JSON.stringify(body) });

export const fetchPollDetails = (accessCode) =>
  request(`/polls/${encodeURIComponent(accessCode)}`);

export const castVote = (accessCode, optionId) =>
  request(`/polls/${encodeURIComponent(accessCode)}/vote`, {
    method: 'POST',
    body: JSON.stringify({ optionId }),
  });

export const fetchManagePoll = (secretToken) =>
  request(`/manage/${encodeURIComponent(secretToken)}`);

export const updatePollStatus = (secretToken, isOpen) =>
  request(`/manage/${encodeURIComponent(secretToken)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isOpen }),
  });
