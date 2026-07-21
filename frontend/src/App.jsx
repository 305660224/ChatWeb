import { useEffect, useState, useRef } from 'react';
import { socket } from './services/socket.service';
import { getRequests, createRequest, updateStatus, cancelRequest, resolveRequest } from './services/api.service';
import { pollRequests } from './services/polling.service';
import { longPoll } from './services/longpolling.service';
import { createSSEConnection } from './services/sse.service';
import RequestForm from './components/RequestForm';
import RequestList from './components/RequestList';

export default function App() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('sync');
  const lastIdRef = useRef(0);
  const abortControllerRef = useRef(null);

  const loadRequests = async (method = 'sync') => {
    try {
      setLoading(true);
      setError('');
      let data;
      if (method === 'polling') {
        data = await pollRequests();
      } else {
        const result = await getRequests();
        data = result.data;
      }
      setRequests(data);
      if (data.length > 0) lastIdRef.current = data[0].id;
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      const result = await createRequest(formData);
      if (mode === 'sync') {
        // En modo síncrono, recargamos toda la lista desde el servidor
        await loadRequests('sync');
      } else {
        setRequests(prev => [result.data, ...prev]);
        if (result.data.id > lastIdRef.current) lastIdRef.current = result.data.id;
      }
      // Notificar cambio para long polling y SSE
      await fetch(`${import.meta.env.VITE_API_URL}/api/notify-change`, { method: 'POST' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdate = async (id, estado) => {
    try {
      const result = await updateStatus(id, estado);
      if (mode === 'sync') {
        await loadRequests('sync');
      } else {
        setRequests(prev => prev.map(r => r.id === id ? result.data : r));
      }
      await fetch(`${import.meta.env.VITE_API_URL}/api/notify-change`, { method: 'POST' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = async (id) => {
    try {
      const result = await cancelRequest(id);
      if (mode === 'sync') {
        await loadRequests('sync');
      } else {
        setRequests(prev => prev.map(r => r.id === id ? result.data : r));
      }
      await fetch(`${import.meta.env.VITE_API_URL}/api/notify-change`, { method: 'POST' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResolve = async (id) => {
    try {
      const result = await resolveRequest(id);
      if (mode === 'sync') {
        await loadRequests('sync');
      } else {
        setRequests(prev => prev.map(r => r.id === id ? result.data : r));
      }
      await fetch(`${import.meta.env.VITE_API_URL}/api/notify-change`, { method: 'POST' });
    } catch (err) {
      setError(err.message);
    }
  };

  // Polling automático (cada 10 segundos)
  useEffect(() => {
    if (mode !== 'polling') return;
    const interval = setInterval(() => {
      loadRequests('polling');
    }, 10000);
    return () => clearInterval(interval);
  }, [mode]);

  // Long polling
  useEffect(() => {
    if (mode !== 'longpolling') return;
    let active = true;
    const poll = async (since) => {
      try {
        const result = await longPoll(since, abortControllerRef.current?.signal);
        if (!active) return;
        if (result.data && result.data.length > 0) {
          setRequests(result.data);
          if (result.data.length > 0) lastIdRef.current = result.data[0].id;
        }
        poll(lastIdRef.current);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
        if (active) {
          setTimeout(() => poll(lastIdRef.current), 1000);
        }
      }
    };
    abortControllerRef.current = new AbortController();
    poll(lastIdRef.current);
    return () => {
      active = false;
      abortControllerRef.current?.abort();
    };
  }, [mode]);

  // SSE
  useEffect(() => {
    if (mode !== 'sse') return;
    const eventSource = createSSEConnection();
    eventSource.addEventListener('update', (e) => {
      try {
        const payload = JSON.parse(e.data);
        if (payload.data) setRequests(payload.data);
      } catch (err) {
        console.error('SSE error:', err);
      }
    });
    eventSource.onerror = () => {
      console.warn('SSE error, reconectando...');
    };
    return () => eventSource.close();
  }, [mode]);

  // WebSocket
  useEffect(() => {
    if (mode !== 'websocket') return;
    socket.connect();
    socket.on('request-update', (data) => {
      setRequests(data);
    });
    return () => {
      socket.off('request-update');
      socket.disconnect();
    };
  }, [mode]);

  // Carga inicial
  useEffect(() => {
    loadRequests('sync');
  }, []);

  return (
    <main className="container py-4">
      <h1>Sistema de Solicitudes</h1>
      <p className="lead">SmartNotify Solutions</p>

      <div className="mb-3">
        <label className="form-label">Tipo de comunicación:</label>
        <select className="form-select" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="sync">Síncrona (GET/POST)</option>
          <option value="async">Asíncrona (fetch)</option>
          <option value="polling">Polling (cada 10s)</option>
          <option value="longpolling">Long Polling</option>
          <option value="sse">Server-Sent Events</option>
          <option value="websocket">WebSocket</option>
        </select>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {loading && <div className="alert alert-info">Cargando...</div>}

      <RequestForm onSubmit={handleCreate} />

      <button className="btn btn-outline-primary mb-3" onClick={() => loadRequests('async')} disabled={loading}>
        Actualizar (Async)
      </button>

      <RequestList
        requests={requests}
        onUpdate={handleUpdate}
        onCancel={handleCancel}
        onResolve={handleResolve}
      />
    </main>
  );
}