import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import requestRoutes from './routes/request.routes.js';
import * as service from './services/request.service.js';
import pool from './config/database.js';

const app = express();
const PORT = Number(process.env.PORT ?? 3000);
const FRONTEND_URL = process.env.FRONTEND_URL ?? 'http://localhost:5173';

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: FRONTEND_URL } });

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

// ====== Colas para long polling y SSE ======
let longPollingClients = [];
let sseClients = [];

// ====== Rutas API ======
app.use('/api/requests', requestRoutes);

// ====== Endpoint para polling (GET normal) ======
app.get('/api/requests-poll', async (req, res) => {
  try {
    const requests = await service.getAllRequests();
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ====== Endpoint para long polling (espera cambios) ======
app.get('/api/requests-longpoll', async (req, res) => {
  const since = parseInt(req.query.since) || 0;
  try {
    const all = await service.getAllRequests();
    const latestId = all.length > 0 ? all[0].id : 0;
    if (latestId > since) {
      return res.json({ success: true, data: all, timeout: false });
    }
    const client = { since, response: res };
    longPollingClients.push(client);
    const timeoutId = setTimeout(() => {
      longPollingClients = longPollingClients.filter(c => c !== client);
      if (!res.headersSent) {
        res.json({ success: true, data: [], timeout: true });
      }
    }, 25000);
    req.on('close', () => {
      clearTimeout(timeoutId);
      longPollingClients = longPollingClients.filter(c => c !== client);
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ====== Endpoint SSE ======
app.get('/api/requests-events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();
  res.write(': connected\n\n');
  const client = { response: res };
  sseClients.push(client);
  const heartbeat = setInterval(() => {
    res.write(': keep-alive\n\n');
  }, 15000);
  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients = sseClients.filter(c => c !== client);
    res.end();
  });
});

// ====== Función para notificar cambios ======
async function notifyChanges() {
  try {
    const all = await service.getAllRequests();
    const latestId = all.length > 0 ? all[0].id : 0;
    // Long polling
    for (const client of longPollingClients) {
      if (!client.response.headersSent) {
        client.response.json({ success: true, data: all, timeout: false });
      }
    }
    longPollingClients = [];
    // SSE
    const payload = JSON.stringify({ type: 'update', data: all });
    for (const client of sseClients) {
      client.response.write(`event: update\ndata: ${payload}\n\n`);
    }
    // WebSocket (broadcast)
    io.emit('request-update', all);
  } catch (err) {
    console.error('Error notifying changes:', err);
  }
}

// ====== Endpoint para recibir webhook de cambio (usado por actualizaciones) ======
app.post('/api/notify-change', async (req, res) => {
  await notifyChanges();
  res.json({ success: true });
});

// ====== WebSocket ======
io.on('connection', (socket) => {
  console.log('Cliente WebSocket conectado:', socket.id);

  socket.on('register-user', (user) => {
    socket.data.user = user;
    io.emit('connected-users', getConnectedUsers());
  });

  socket.on('disconnect', () => {
    io.emit('connected-users', getConnectedUsers());
  });
});

function getConnectedUsers() {
  const users = [];
  for (const [id, socket] of io.sockets.sockets) {
    if (socket.data.user) users.push(socket.data.user);
  }
  return users;
}

// ====== Iniciar servidor ======
httpServer.listen(PORT, async () => {
  console.log(`Servidor en http://localhost:${PORT}`);
  // Verificar conexión DB
  try {
    await pool.getConnection();
    console.log('Base de datos conectada');
  } catch (err) {
    console.error('Error de base de datos:', err.message);
  }
});

// ====== Notificar cambios automáticamente (ejemplo cada 30s) ======
setInterval(async () => {
  // Solo para demostrar polling, pero en realidad se notifica al modificar
  // Aquí se puede implementar una verificación periódica si se desea
}, 30000);