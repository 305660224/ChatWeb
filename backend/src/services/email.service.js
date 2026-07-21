import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export async function sendStatusEmail(request, actionLink) {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const statusMap = {
    pendiente: 'Pendiente',
    asignada: 'Asignada',
    'en proceso': 'En proceso',
    finalizada: 'Finalizada',
    cancelada: 'Cancelada'
  };

  const html = `
    <h2>Solicitud #${request.id}</h2>
    <p><strong>Cliente:</strong> ${request.nombreCliente}</p>
    <p><strong>Asunto:</strong> ${request.asunto}</p>
    <p><strong>Estado:</strong> ${statusMap[request.estado] || request.estado}</p>
    <p><strong>Descripción:</strong> ${request.descripcion}</p>
    <p>Fecha: ${new Date(request.fechaCreacion).toLocaleString()}</p>
    <hr>
    <p>Acciones:</p>
    <ul>
      <li><a href="${baseUrl}/solicitud/${request.id}">Ver solicitud</a></li>
      <li><a href="${baseUrl}/confirmar/${request.id}">Confirmar recepción</a></li>
      <li><a href="${baseUrl}/cancelar/${request.id}">Cancelar solicitud</a></li>
      <li><a href="${baseUrl}/evaluacion/${request.id}">Evaluar servicio</a></li>
    </ul>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: request.correo,
    subject: `Actualización de su solicitud #${request.id}`,
    html
  });
}