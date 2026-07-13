const API_URL =
  import.meta.env.VITE_API_URL;

// Función para crear la conexión SSE
export function createEventConnection() {
  return new EventSource(
    `${API_URL}/api/messages/events`
  );
}

async function processResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ??
        "No fue posible completar la operación."
    );
  }

  return data;
}

export async function getMessages() {
  const response = await fetch(
    `${API_URL}/api/messages`
  );

  return processResponse(response);
}

export async function sendMessage(message) {
  const response = await fetch(
    `${API_URL}/api/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(message)
    }
  );

  return processResponse(response);
}

// Función para esperar nuevos mensajes
export async function waitForMessages(after,signal) {
  const response = await fetch(
    `${API_URL}/api/messages/wait?after=${after}`,
    {
      signal
    }
  );

  return processResponse(response);
}