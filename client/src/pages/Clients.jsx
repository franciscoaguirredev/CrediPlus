import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Clients() {
    const [clients, setClients] = useState([]);
    const [q, setQ] = useState('');
    const [err, setErr] = useState(null);

    function load(query = '') {
        const url = query ? `/api/clients?q=${encodeURIComponent(query)}` : '/api/clients';
        api.get(url).then(setClients).catch((e) => setErr(e.message));
    }

    useEffect(() => { load(); }, []);

    return (
        <>
            <div className="actions-bar">
                <h1>Clientes</h1>
                <Link to="/clientes/nuevo" className="btn">+ Nuevo Cliente</Link>
            </div>
            <div className="form-row">
                <input
                    placeholder="Buscar por nombre o identificacion..."
                    value={q}
                    onChange={(e) => { setQ(e.target.value); load(e.target.value); }}
                />
            </div>
            {err && <div className="alert alert-error">{err}</div>}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Identificacion</th>
                            <th>Nombre</th>
                            <th>Telefono</th>
                            <th>Ocupacion</th>
                            <th>Ingresos</th>
                        </tr>
                    </thead>
                    <tbody>
                        {clients.map((c) => (
                            <tr key={c.id}>
                                <td>{c.identificacion}</td>
                                <td>{c.nombre} {c.apellido}</td>
                                <td>{c.telefono}</td>
                                <td>{c.ocupacion}</td>
                                <td className="amount">${Number(c.ingresos_mensuales).toLocaleString('es-CO')}</td>
                            </tr>
                        ))}
                        {clients.length === 0 && (
                            <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-soft)' }}>
                                Sin resultados.
                            </td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}
