const API_URL = import.meta.env.VITE_API_URL;

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Error');
  return data;
}

export async function getRequests() {
  const res = await fetch(`${API_URL}/api/requests`);
  return handleResponse(res);
}

export async function getRequest(id) {
  const res = await fetch(`${API_URL}/api/requests/${id}`);
  return handleResponse(res);
}

export async function createRequest(data) {
  const res = await fetch(`${API_URL}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function updateStatus(id, estado) {
  const res = await fetch(`${API_URL}/api/requests/${id}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado })
  });
  return handleResponse(res);
}

export async function cancelRequest(id) {
  const res = await fetch(`${API_URL}/api/requests/${id}/cancelar`, {
    method: 'PATCH'
  });
  return handleResponse(res);
}

export async function resolveRequest(id) {
  const res = await fetch(`${API_URL}/api/requests/${id}/resolver`, {
    method: 'PATCH'
  });
  return handleResponse(res);
}