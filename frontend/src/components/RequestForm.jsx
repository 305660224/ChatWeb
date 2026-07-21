import { useState } from 'react';

export default function RequestForm({ onSubmit }) {
  const [form, setForm] = useState({ nombreCliente: '', correo: '', asunto: '', descripcion: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(form);
      setForm({ nombreCliente: '', correo: '', asunto: '', descripcion: '' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-3 mb-4">
      <h5>Nueva solicitud</h5>
      <div className="mb-2">
        <input name="nombreCliente" className="form-control" placeholder="Nombre" value={form.nombreCliente} onChange={handleChange} required />
      </div>
      <div className="mb-2">
        <input name="correo" type="email" className="form-control" placeholder="Correo" value={form.correo} onChange={handleChange} required />
      </div>
      <div className="mb-2">
        <input name="asunto" className="form-control" placeholder="Asunto" value={form.asunto} onChange={handleChange} required />
      </div>
      <div className="mb-2">
        <textarea name="descripcion" className="form-control" placeholder="Descripción" rows="3" value={form.descripcion} onChange={handleChange} required />
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Enviando...' : 'Crear solicitud'}
      </button>
    </form>
  );
}