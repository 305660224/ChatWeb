import RequestItem from './RequestItem';

export default function RequestList({ requests, onUpdate, onCancel, onResolve }) {
  return (
    <div className="request-container">
      {requests.length === 0 ? (
        <div className="alert alert-info">No hay solicitudes</div>
      ) : (
        requests.map(req => (
          <RequestItem
            key={req.id}
            request={req}
            onUpdate={onUpdate}
            onCancel={onCancel}
            onResolve={onResolve}
          />
        ))
      )}
    </div>
  );
}