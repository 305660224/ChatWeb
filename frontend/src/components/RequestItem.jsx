import StatusBadge from './StatusBadge';

export default function RequestItem({ request, onUpdate, onCancel, onResolve }) {
  return (
    <div className="card mb-2">
      <div className="card-body">
        <h5 className="card-title">{request.asunto}</h5>
        <p className="card-text"><strong>Cliente:</strong> {request.nombreCliente}</p>
        <p className="card-text"><strong>Correo:</strong> {request.correo}</p>
        <p className="card-text">{request.descripcion}</p>
        <p className="card-text"><StatusBadge status={request.estado} /></p>
        <p className="text-muted small">Creada: {new Date(request.fechaCreacion).toLocaleString()}</p>
        <div className="btn-group" role="group">
          <button className="btn btn-sm btn-outline-secondary" onClick={() => onUpdate(request.id, 'asignada')}>Asignar</button>
          <button className="btn btn-sm btn-outline-primary" onClick={() => onUpdate(request.id, 'en proceso')}>En proceso</button>
          <button className="btn btn-sm btn-outline-success" onClick={() => onResolve(request.id)}>Finalizar</button>
          <button className="btn btn-sm btn-outline-danger" onClick={() => onCancel(request.id)}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}