import {
  useEffect,
  useState
} from "react";

import MessageForm from "./components/MessageForm";
import MessageList from "./components/MessageList";

import {
  getMessages,
  sendMessage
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

  async function loadMessages() {
    try {
      setLoading(true);
      setError("");

      const data =
        await getMessages();

      setMessages(data.messages);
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
  loadMessages();

  const intervalId =
    setInterval(() => {
      loadMessages();
    }, 3000);

  return () => {
    clearInterval(intervalId);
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