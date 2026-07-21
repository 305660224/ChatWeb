const API_URL = import.meta.env.VITE_API_URL;

export async function pollRequests() {
  const res = await fetch(`${API_URL}/api/requests-poll`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error');
  return data.data;
}