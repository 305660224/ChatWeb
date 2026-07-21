const API_URL = import.meta.env.VITE_API_URL;

export async function longPoll(since, signal) {
  const res = await fetch(`${API_URL}/api/requests-longpoll?since=${since}`, { signal });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Error');
  return data;
}