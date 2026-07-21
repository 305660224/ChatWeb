export default function StatusBadge({ status }) {
  const map = {
    pendiente: 'bg-warning text-dark',
    asignada: 'bg-info text-white',
    'en proceso': 'bg-primary text-white',
    finalizada: 'bg-success text-white',
    cancelada: 'bg-secondary text-white'
  };
  const className = map[status] || 'bg-light';
  return <span className={`badge ${className}`}>{status}</span>;
}