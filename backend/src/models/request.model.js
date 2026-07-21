import pool from '../config/database.js';

export async function findAll() {
  const [rows] = await pool.query('SELECT * FROM solicitudes ORDER BY fechaCreacion DESC');
  return rows;
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM solicitudes WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function create(data) {
  const { nombreCliente, correo, asunto, descripcion } = data;
  const [result] = await pool.query(
    'INSERT INTO solicitudes (nombreCliente, correo, asunto, descripcion) VALUES (?, ?, ?, ?)',
    [nombreCliente, correo, asunto, descripcion]
  );
  const newId = result.insertId;
  return findById(newId);
}

export async function updateStatus(id, estado) {
  await pool.query('UPDATE solicitudes SET estado = ? WHERE id = ?', [estado, id]);
  return findById(id);
}

export async function cancel(id) {
  return updateStatus(id, 'cancelada');
}

export async function resolve(id) {
  return updateStatus(id, 'finalizada');
}