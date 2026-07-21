CREATE TABLE IF NOT EXISTS solicitudes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombreCliente VARCHAR(100) NOT NULL,
  correo VARCHAR(100) NOT NULL,
  asunto VARCHAR(200) NOT NULL,
  descripcion TEXT NOT NULL,
  estado ENUM('pendiente','asignada','en proceso','finalizada','cancelada') DEFAULT 'pendiente',
  fechaCreacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fechaActualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO solicitudes (nombreCliente, correo, asunto, descripcion, estado) VALUES
('Cliente Demo', 'demo@example.com', 'Problema con login', 'No puedo acceder a mi cuenta', 'pendiente');