import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtCOP, fmtDate } from '../api/client.js';

export default function Credits() {
    const [credits, setCredits] = useState([]);
    const [err, setErr] = useState(null);

    useEffect(() => {
        api.get('/api/credits').then(setCredits).catch((e) => setErr(e.message));
    }, []);

    return (
        <>
            <div className="actions-bar">
                <h1>Creditos</h1>
                <Link className="btn" to="/creditos/nuevo">+ Nuevo Credito</Link>
            </div>
            {err && <div className="alert alert-error">{err}</div>}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Cliente</th>
                            <th>Monto</th>
                            <th>Saldo</th>
                            <th>Plazo</th>
                            <th>Inicio</th>
                            <th>Estrategia</th>
                            <th>Estado</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {credits.map((c) => (
                            <tr key={c.id}>
                                <td>{c.id}</td>
                                <td>{c.cliente_nombre}</td>
                                <td className="amount">{fmtCOP(c.monto)}</td>
                                <td className="amount">{fmtCOP(c.saldo_capital)}</td>
                                <td>{c.plazo_cuotas} {c.frecuencia}</td>
                                <td>{fmtDate(c.fecha_inicio)}</td>
                                <td>{c.estrategia}</td>
                                <td><span className={`badge badge-${c.estado}`}>{c.estado}</span></td>
                                <td><Link to={`/creditos/${c.id}`}>Ver</Link></td>
                            </tr>
                        ))}
                        {credits.length === 0 && (
                            <tr><td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-soft)' }}>
                                Sin creditos registrados.
                            </td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}
