import {
  useEffect,
  useRef,
  useState
} from "react";

//Agregado
import {
  socket
} from "./services/socket.service";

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

  // Estado para manejar la lista de usuarios conectados y el usuario conectados
  const [
    connectedUsers,
    setConnectedUsers
  ] = useState([]);

  // Estado para manejar el usuario que está escribiendo
  const [
    typingUser,
    setTypingUser
  ] = useState("");

  // Estado para manejar la conexión de Socket.IO
  const [
    connected,
    setConnected
  ] = useState(false);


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

  // Función para manejar el evento de tipeo
  function handleTyping(isTyping) {
    socket.emit(
      "typing",
      isTyping
    );
  }

  // Función para manejar el cambio de usuario
  function handleUserChange(event) {
    const newUser =
      event.target.value;

    setUser(newUser);

    if (
      socket.connected &&
      newUser.trim().length >= 3
    ) {
      socket.emit(
        "register-user",
        newUser.trim()
      );
    }
  }

  // Modificado para websocket
  async function handleSend(message) {
    if (!socket.connected) {
      setError(
        "No existe conexión con el servidor."
      );

      return false;
    }

    socket.emit(
      "send-message",
      {
        content: message.content
      }
    );

    return true;
  }

  //Modificado para manejar la comunicación websocket
  useEffect(() => {
    function handleConnect() {
      setConnected(true);
      setError("");

      if (
        user.trim().length >= 3
      ) {
        socket.emit(
          "register-user",
          user.trim()
        );
      }
    }

    function handleDisconnect() {
      setConnected(false);
    }

    function handleMessage(message) {
      setMessages(
        (currentMessages) => [
          ...currentMessages,
          message
        ]
      );
    }

    function handleUsers(users) {
      setConnectedUsers(users);
    }

    function handleTyping(data) {
      setTypingUser(
        data.isTyping
          ? data.user
          : ""
      );
    }

    function handleError(data) {
      setError(data.message);
    }

    socket.on(
      "connect",
      handleConnect
    );

    socket.on(
      "disconnect",
      handleDisconnect
    );

    socket.on(
      "new-message",
      handleMessage
    );

    socket.on(
      "connected-users",
      handleUsers
    );

    socket.on(
      "user-typing",
      handleTyping
    );

    socket.on(
      "chat-error",
      handleError
    );

    socket.connect();

    return () => {
      socket.off(
        "connect",
        handleConnect
      );

      socket.off(
        "disconnect",
        handleDisconnect
      );

      socket.off(
        "new-message",
        handleMessage
      );

      socket.off(
        "connected-users",
        handleUsers
      );

      socket.off(
        "user-typing",
        handleTyping
      );

      socket.off(
        "chat-error",
        handleError
      );

      socket.disconnect();
    };
  }, [user]);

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

      <aside className="card shadow-sm mt-3">
        <div className="card-header">
          <strong>
            👥 Usuarios conectados
          </strong>
        </div>

        <div className="card-body">
          {connectedUsers.length === 0 ? (
            <p className="text-secondary">
              No hay usuarios registrados.
            </p>
          ) : (
            <ul className="list-group">
              {connectedUsers.map(
                (
                  connectedUser,
                  index
                ) => (
                  <li
                    key={`${connectedUser}-${index}`}
                    className="list-group-item"
                  >
                    🟢 {connectedUser}
                  </li>
                )
              )}
            </ul>
          )}
        </div>
      </aside>

      <div
        className={`alert ${connected
          ? "alert-success"
          : "alert-secondary"
          }`}
      >
        {connected
          ? "🟢 Conectado"
          : "🔴 Desconectado"}
      </div>

      {typingUser && (
        <p className="text-secondary">
          ⌨️ {typingUser} está escribiendo...
        </p>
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
            onChange={handleUserChange}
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
        onTyping={handleTyping}
        disabled={
          user.trim().length < 3 ||
          !connected
        }
      />
    </main>
  );
}