import MessageItem from "./MessageItem";

export default function MessageList({
  messages,
  currentUser
}) {
  return (
    <section className="card shadow-sm mb-3">
      <div className="card-header">
        <strong>
          📋 Mensajes
        </strong>
      </div>

      <div className="card-body message-container">
        {messages.length === 0 ? (
          <div className="alert alert-info">
            No hay mensajes.
          </div>
        ) : (
          messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              currentUser={currentUser}
            />
          ))
        )}
      </div>
    </section>
  );
}