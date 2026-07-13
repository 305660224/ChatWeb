import {
  useEffect,
  useRef,
  useState
} from "react";

import MessageForm from "./components/MessageForm";
import MessageList from "./components/MessageList";

//Se importa la función waitForMessages para la comunicación asíncrona
import {
  getMessages,
  sendMessage,
  //waitForMessages
  createEventConnection
} from "./services/message.service";

export default function App() {
  const [user, setUser] =
    useState("");

  const [messages, setMessages] =
    useState([]);

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  //Referencia para almacenar el ID del último mensaje recibido
  const lastMessageIdRef = useRef(0);

  async function loadMessages() {
    try {
      setLoading(true);
      setError("");

      const data =
        await getMessages();

      setMessages(data.messages);

      // Actualizar el ID del último mensaje recibido
      lastMessageIdRef.current = data.messages.at(-1)?.id ?? 0;
    } catch (currentError) {
      setError(
        currentError.message
      );
    } finally {
      setLoading(false);
    }
  }

  // Función para enviar un mensaje (Modificada)
  async function handleSend(message) {
    try {
      setError("");

      await sendMessage(message);

      return true;
    } catch (currentError) {
      setError(
        currentError.message
      );

      return false;
    }
  }

  //Modificación del useEffect para usar SSE en lugar de la comunicación asíncrona
  useEffect(() => {
    loadMessages();

    const eventSource =
      createEventConnection();

    eventSource.onopen = () => {
      console.log(
        "Conexión SSE establecida"
      );
    };

    eventSource.addEventListener(
      "new-message",
      (event) => {
        const message =
          JSON.parse(event.data);

        setMessages(
          (currentMessages) => {
            const exists =
              currentMessages.some(
                (currentMessage) =>
                  currentMessage.id ===
                  message.id
              );

            if (exists) {
              return currentMessages;
            }

            return [
              ...currentMessages,
              message
            ];
          }
        );
      }
    );

    eventSource.onerror = () => {
      setError(
        "La conexión SSE se interrumpió."
      );
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <main className="container py-4">
      <h1>💬 ChatLab</h1>

      <p className="lead">
        Etapa 2: comunicación asíncrona
      </p>

      {error && (
        <div className="alert alert-danger">
          ⚠️ {error}
        </div>
      )}

      <div className="card shadow-sm mb-3">
        <div className="card-body">
          <label
            htmlFor="user"
            className="form-label fw-bold"
          >
            👤 Nombre
          </label>

          <input
            id="user"
            className="form-control"
            minLength="3"
            maxLength="20"
            value={user}
            onChange={(event) =>
              setUser(
                event.target.value
              )
            }
          />
        </div>
      </div>

      <button
        type="button"
        className="btn btn-outline-primary mb-3"
        onClick={loadMessages}
        disabled={loading}
      >
        🔄 Consultar mensajes
      </button>

      <MessageList
        messages={messages}
        currentUser={user}
      />

      <MessageForm
        user={user}
        onSend={handleSend}
        disabled={
          user.trim().length < 3
        }
      />
    </main>
  );
}