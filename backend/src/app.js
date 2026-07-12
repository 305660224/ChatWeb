import "dotenv/config";

import express from "express";

import {
  createMessage,
  getAllMessages
} from "./services/message.service.js";

const app = express();

const PORT = Number(
  process.env.PORT ?? 3000
);

app.use(
  express.urlencoded({
    extended: true
  })
);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function generateChatPage(errorMessage = "") {
  const messages = getAllMessages();

  const messageItems = messages
    .map(
      (message) => `
        <article class="message">
          <strong>
            👤 ${escapeHtml(message.user)}
          </strong>

          <p>
            ${escapeHtml(message.content)}
          </p>

          <small>
            ${new Date(
              message.sentAt
            ).toLocaleString()}
          </small>
        </article>
      `
    )
    .join("");

  return `
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="UTF-8">

        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        >

        <title>ChatWeb</title>

        <style>
          body {
            max-width: 800px;
            margin: 30px auto;
            padding: 20px;
            font-family: Arial, sans-serif;
            background: #f4f7fb;
          }

          form,
          .messages {
            padding: 20px;
            margin-bottom: 20px;
            border-radius: 12px;
            background: white;
          }

          input,
          button {
            box-sizing: border-box;
            width: 100%;
            padding: 10px;
            margin-bottom: 10px;
          }

          button {
            color: white;
            border: none;
            background: #0d6efd;
            cursor: pointer;
          }

          .message {
            padding: 12px;
            margin-bottom: 10px;
            border-left: 4px solid #0d6efd;
            background: #eef5ff;
          }

          .error {
            padding: 12px;
            margin-bottom: 20px;
            color: #842029;
            background: #f8d7da;
          }
        </style>
      </head>

      <body>
        <h1>💬 ChatWeb</h1>
          
        ${
          errorMessage
            ? `<div class="error">⚠️ ${escapeHtml(
                errorMessage
              )}</div>`
            : ""
        }

        <form
          action="/messages"
          method="POST"
        >
          <label for="user">
            👤 Nombre
          </label>

          <input
            id="user"
            name="user"
            type="text"
            minlength="3"
            maxlength="20"
            required
          >

          <label for="content">
            💬 Mensaje
          </label>

          <input
            id="content"
            name="content"
            type="text"
            maxlength="300"
            required
          >

          <button type="submit">
            📤 Enviar mensaje
          </button>
        </form>

        <section class="messages">
          <h2>📋 Mensajes</h2>

          ${messageItems}
        </section>
      </body>
    </html>
  `;
}

app.get("/", (req, res) => {
  res.send(generateChatPage());
});

app.post("/messages", (req, res) => {
  const user =
    typeof req.body.user === "string"
      ? req.body.user.trim()
      : "";

  const content =
    typeof req.body.content === "string"
      ? req.body.content.trim()
      : "";

  if (
    user.length < 3 ||
    user.length > 20
  ) {
    return res
      .status(400)
      .send(
        generateChatPage(
          "El nombre debe contener entre 3 y 20 caracteres."
        )
      );
  }

  if (
    content.length < 1 ||
    content.length > 300
  ) {
    return res
      .status(400)
      .send(
        generateChatPage(
          "El mensaje debe contener entre 1 y 300 caracteres."
        )
      );
  }

  createMessage({
    user,
    content
  });

  /*
   * El servidor redirige al navegador.
   * El navegador realiza nuevamente GET /.
   */
  res.redirect("/");
});

app.listen(PORT, () => {
  console.log(
    `Servidor disponible en http://localhost:${PORT}`
  );
});