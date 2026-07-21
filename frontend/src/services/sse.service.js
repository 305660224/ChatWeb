const API_URL = import.meta.env.VITE_API_URL;

export function createSSEConnection() {
  return new EventSource(`${API_URL}/api/requests-events`);
}