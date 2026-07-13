import { useState } from "react";

export default function MessageForm({
  user,
  onSend,
  onTyping,//Agregado para manejar el evento de tipeo
  disabled
}) {
  const [content, setContent] =
    useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanContent =
      content.trim();

    if (!cleanContent) {
      return;
    }

    const sent = await onSend({
      user,
      content: cleanContent
    });

    if (sent) {
      setContent("");
      onTyping?.(false);//Se notifica que dejó de tipear
    }
  }

  return (
    <form
      className="card shadow-sm"
      onSubmit={handleSubmit}
    >
      <div className="card-body">
        <label
          htmlFor="content"
          className="form-label fw-bold"
        >
          💬 Mensaje
        </label>

        <div className="input-group">
          <input
            id="content"
            type="text"
            className="form-control"
            placeholder="Escriba un mensaje"
            maxLength="300"
            value={content}
            disabled={disabled}
            onChange={(event) => {
              const newContent =
                event.target.value;

              setContent(newContent);

              onTyping?.(
                newContent.trim().length > 0
              );
            }}
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={
              disabled ||
              !content.trim()
            }
          >
            📤 Enviar
          </button>
        </div>

        <small className="text-secondary">
          {content.length}/300
        </small>
      </div>
    </form>
  );
}