import "dotenv/config";

import cors from "cors";
import express from "express";

//import { createServer } from "node:http";
import {
  createServer
} from "node:http";

//import { Server } from "socket.io";
import {
  Server
} from "socket.io";

import {
  createMessage,
  getAllMessages,
  getMessagesAfter
} from "./services/message.service.js";

//Colección para las solicitudes pendientes:
let waitingClients = [];

//Colección para los clientes SSE:
let sseClients = [];

const app = express();

const PORT = Number(
  process.env.PORT ?? 3000
);

const FRONTEND_URL =
  process.env.FRONTEND_URL ??
  "http://localhost:5173";

  //convertir la app de express en un servidor HTTP
const httpServer = createServer(app);

//convertir el servidor HTTP en un servidor de WebSocket
const io = new Server(
  httpServer,
  {
    cors: {
      origin: FRONTEND_URL
    }
  }
);

app.use(
  cors({
    origin: FRONTEND_URL
  })
);

app.use(express.json());

//Función para notificar a los clientes pendientes:
/*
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
  */

//Función para notificar a los clientes SSE:
function notifySseClients(
  message
) {
  const data =
    JSON.stringify(message);

  for (const client of sseClients) {
    client.response.write(
      "event: new-message\n"
    );

    client.response.write(
      `data: ${data}\n\n`
    );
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
  //notifyWaitingClients();

  // Notificar a los clientes SSE:
  notifySseClients(newMessage);

  res.status(201).json({
    success: true,
    data: newMessage
  });
});

//Nuevo endpoint para la comunicación asíncrona:
/*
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
*/

//Nuevo endpoint para SSE:
app.get("/api/messages/events",(req, res) => {
    res.setHeader(
      "Content-Type",
      "text/event-stream"
    );

    res.setHeader(
      "Cache-Control",
      "no-cache"
    );

    res.setHeader(
      "Connection",
      "keep-alive"
    );

    res.setHeader(
      "X-Accel-Buffering",
      "no"
    );

    res.flushHeaders();

    res.write(
      ": conexión establecida\n\n"
    );

    const client = {
      id:
        Date.now() +
        Math.random(),
      response: res
    };

    sseClients.push(client);

    const heartbeat =
      setInterval(() => {
        res.write(
          ": keep-alive\n\n"
        );
      }, 15000);

    req.on("close", () => {
      clearInterval(heartbeat);

      sseClients =
        sseClients.filter(
          (currentClient) =>
            currentClient.id !==
            client.id
        );

      res.end();
    });
  }
);

//Evento de conexión de Socket.IO:
const connectedUsers =
  new Map();

io.on(
  "connection",
  (socket) => {
    console.log(
      `Cliente conectado: ${socket.id}`
    );

    socket.on(
      "register-user",
      (user) => {
        const cleanUser =
          typeof user === "string"
            ? user.trim()
            : "";

        if (
          cleanUser.length < 3 ||
          cleanUser.length > 20
        ) {
          socket.emit(
            "chat-error",
            {
              message:
                "El nombre no es válido."
            }
          );

          return;
        }

        connectedUsers.set(
          socket.id,
          cleanUser
        );

        io.emit(
          "connected-users",
          Array.from(
            connectedUsers.values()
          )
        );
      }
    );

    socket.on(
      "send-message",
      (messageData) => {
        const user =
          connectedUsers.get(
            socket.id
          );

        const content =
          typeof messageData?.content ===
          "string"
            ? messageData.content.trim()
            : "";

        if (!user) {
          socket.emit(
            "chat-error",
            {
              message:
                "Debe registrar un usuario."
            }
          );

          return;
        }

        if (
          content.length < 1 ||
          content.length > 300
        ) {
          socket.emit(
            "chat-error",
            {
              message:
                "El mensaje no es válido."
            }
          );

          return;
        }

        const newMessage =
          createMessage({
            user,
            content
          });

        io.emit(
          "new-message",
          newMessage
        );
      }
    );

    socket.on(
      "typing",
      (isTyping) => {
        const user =
          connectedUsers.get(
            socket.id
          );

        if (!user) {
          return;
        }

        socket.broadcast.emit(
          "user-typing",
          {
            user,
            isTyping:
              Boolean(isTyping)
          }
        );
      }
    );

    socket.on(
      "disconnect",
      () => {
        connectedUsers.delete(
          socket.id
        );

        io.emit(
          "connected-users",
          Array.from(
            connectedUsers.values()
          )
        );

        console.log(
          `Cliente desconectado: ${socket.id}`
        );
      }
    );
  }
);

//app.listen(PORT, () => {
  httpServer.listen(PORT,() => {
  console.log(
    `Servidor disponible en http://localhost:${PORT}`
  );
});