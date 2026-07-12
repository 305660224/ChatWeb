export default function MessageItem({
  message,
  currentUser
}) {
  const isOwnMessage =
    message.user === currentUser;

  return (
    <div
      className={`d-flex mb-3 ${
        isOwnMessage
          ? "justify-content-end"
          : "justify-content-start"
      }`}
    >
      <article
        className={`message-bubble ${
          isOwnMessage
            ? "own-message"
            : "other-message"
        }`}
      >
        <strong>
          {isOwnMessage
            ? "👤 Usted"
            : `👤 ${message.user}`}
        </strong>

        <p className="mb-1">
          {message.content}
        </p>

        <small>
          {new Date(
            message.sentAt
          ).toLocaleString()}
        </small>
      </article>
    </div>
  );
}