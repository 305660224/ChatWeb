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
  waitForMessages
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

  async function handleSend(message) {
    try {
      setError("");

      const response =
        await sendMessage(message);

      setMessages(
        (currentMessages) => [
          ...currentMessages,
          response.data
        ]
      );

      return true;
    } catch (currentError) {
      setError(
        currentError.message
      );

      return false;
    }
  }

  useEffect(() => {
  let active = true;

  const controller =
    new AbortController();

  async function startLongPolling() {
    while (active) {
      try {
        const data =
          await waitForMessages(
            lastMessageIdRef.current,
            controller.signal
          );

        if (!active) {
          break;
        }

        if (
          data.messages.length > 0
        ) {
          setMessages(
            (currentMessages) => [
              ...currentMessages,
              ...data.messages
            ]
          );

          lastMessageIdRef.current =
            data.messages.at(-1).id;
        }
      } catch (currentError) {
        if (
          currentError.name ===
            "AbortError" ||
          !active
        ) {
          break;
        }

        setError(
          currentError.message
        );

        await new Promise(
          (resolve) => {
            setTimeout(
              resolve,
              3000
            );
          }
        );
      }
    }
  }

  loadMessages().then(() => {
    startLongPolling();
  });

  return () => {
    active = false;
    controller.abort();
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