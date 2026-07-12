import "dotenv/config";

import cors from "cors";
import express from "express";

import {
  createMessage,
  getAllMessages,
  getMessagesAfter
} from "./services/message.service.js";

//Colección para las solicitudes pendientes:
let waitingClients = [];

const app = express();

const PORT = Number(
  process.env.PORT ?? 3000
);

const FRONTEND_URL =
  process.env.FRONTEND_URL ??
  "http://localhost:5173";

app.use(
  cors({
    origin: FRONTEND_URL
  })
);

app.use(express.json());

//Función para notificar a los clientes pendientes:
function notifyWaitingClients() {
  const clients = [
    ...waitingClients
  ];

  waitingClients = [];

  for (const client of clients) {
    const newMessages =
      getMessagesAfter(
        client.after
      );

    if (
      !client.response.headersSent
    ) {
      client.response.json({
        success: true,
        timeout: false,
        messages: newMessages
      });
    }
  }
}

app.get("/", (req, res) => {
  res.json({
    name: "ChatLab API",
    status: "running"
  });
});

app.get("/api/messages", (req, res) => {
  const messages = getAllMessages();

  res.json({
    success: true,
    count: messages.length,
    messages
  });
});

app.post("/api/messages", (req, res) => {
  const user =
    typeof req.body?.user === "string"
      ? req.body.user.trim()
      : "";

  const content =
    typeof req.body?.content === "string"
      ? req.body.content.trim()
      : "";

  if (
    user.length < 3 ||
    user.length > 20
  ) {
    return res.status(400).json({
      success: false,
      message:
        "El nombre debe contener entre 3 y 20 caracteres."
    });
  }

  if (
    content.length < 1 ||
    content.length > 300
  ) {
    return res.status(400).json({
      success: false,
      message:
        "El mensaje debe contener entre 1 y 300 caracteres."
    });
  }

  const newMessage = createMessage({
    user,
    content
  });

  // Notificar a los clientes pendientes:
  notifyWaitingClients();

  res.status(201).json({
    success: true,
    data: newMessage
  });
});

//Nuevo endpoint para la comunicación asíncrona:
app.get("/api/messages/wait",(req, res) => {
    const after = Number(
      req.query.after ?? 0
    );

    if (
      !Number.isInteger(after) ||
      after < 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "El parámetro after no es válido."
      });
    }

    const newMessages =
      getMessagesAfter(after);

    if (newMessages.length > 0) {
      return res.json({
        success: true,
        timeout: false,
        messages: newMessages
      });
    }

    const client = {
      id:
        Date.now() +
        Math.random(),
      after,
      response: res
    };

    waitingClients.push(client);

    const timeoutId =
      setTimeout(() => {
        waitingClients =
          waitingClients.filter(
            (currentClient) =>
              currentClient.id !==
              client.id
          );

        if (!res.headersSent) {
          res.json({
            success: true,
            timeout: true,
            messages: []
          });
        }
      }, 25000);

    req.on("close", () => {
      clearTimeout(timeoutId);

      waitingClients =
        waitingClients.filter(
          (currentClient) =>
            currentClient.id !==
            client.id
        );
    });
  }
);

app.listen(PORT, () => {
  console.log(
    `Servidor disponible en http://localhost:${PORT}`
  );
});