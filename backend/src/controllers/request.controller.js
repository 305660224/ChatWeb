import * as service from '../services/request.service.js';

export async function getAll(req, res) {
  try {
    const requests = await service.getAllRequests();
    res.json({ success: true, data: requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function getOne(req, res) {
  try {
    const id = parseInt(req.params.id);
    const request = await service.getRequestById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'No encontrada' });
    }
    res.json({ success: true, data: request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function create(req, res) {
  try {
    const { nombreCliente, correo, asunto, descripcion } = req.body;
    if (!nombreCliente || !correo || !asunto || !descripcion) {
      return res.status(400).json({ success: false, message: 'Faltan campos' });
    }
    const newRequest = await service.createRequest({ nombreCliente, correo, asunto, descripcion });
    res.status(201).json({ success: true, data: newRequest });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function updateStatus(req, res) {
  try {
    const id = parseInt(req.params.id);
    const { estado } = req.body;
    const validStates = ['pendiente','asignada','en proceso','finalizada','cancelada'];
    if (!validStates.includes(estado)) {
      return res.status(400).json({ success: false, message: 'Estado inválido' });
    }
    const updated = await service.updateRequestStatus(id, estado);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'No encontrada' });
    }
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function cancel(req, res) {
  try {
    const id = parseInt(req.params.id);
    const updated = await service.cancelRequest(id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'No encontrada' });
    }
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export async function resolve(req, res) {
  try {
    const id = parseInt(req.params.id);
    const updated = await service.resolveRequest(id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'No encontrada' });
    }
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}