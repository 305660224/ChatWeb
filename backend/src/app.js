import "dotenv/config";

import cors from "cors";
import express from "express";

import {
  createMessage,
  getAllMessages
} from "./services/message.service.js";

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

  res.status(201).json({
    success: true,
    data: newMessage
  });
});

app.listen(PORT, () => {
  console.log(
    `Servidor disponible en http://localhost:${PORT}`
  );
});