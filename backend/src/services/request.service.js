import * as model from '../models/request.model.js';
import { sendStatusEmail } from './email.service.js';

// Función auxiliar que captura errores de envío de correo
async function safeSendEmail(request, action) {
  try {
    await sendStatusEmail(request, action);
  } catch (err) {
    // Solo mostramos el error en consola, pero no interrumpimos la operación
    console.error(`Error al enviar correo (${action}):`, err.message);
  }
}

export async function getAllRequests() {
  return model.findAll();
}

export async function getRequestById(id) {
  return model.findById(id);
}

export async function createRequest(data) {
  const newRequest = await model.create(data);
  // Enviamos el correo sin esperar a que termine (para no bloquear)
  safeSendEmail(newRequest, 'creada');
  return newRequest;
}

export async function updateRequestStatus(id, estado) {
  const updated = await model.updateStatus(id, estado);
  if (updated) {
    safeSendEmail(updated, 'actualizada');
  }
  return updated;
}

export async function cancelRequest(id) {
  const updated = await model.cancel(id);
  if (updated) {
    safeSendEmail(updated, 'cancelada');
  }
  return updated;
}

export async function resolveRequest(id) {
  const updated = await model.resolve(id);
  if (updated) {
    safeSendEmail(updated, 'resuelta');
  }
  return updated;
}