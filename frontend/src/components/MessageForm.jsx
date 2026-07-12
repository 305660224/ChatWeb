import { useState } from "react";

export default function MessageForm({
  user,
  onSend,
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
            onChange={(event) =>
              setContent(
                event.target.value
              )
            }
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