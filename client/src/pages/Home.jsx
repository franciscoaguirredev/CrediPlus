import { useEffect, useState } from 'react';
import { api, fmtCOP, fmtDate } from '../api/client.js';

export default function Home() {
    const [pagos, setPagos] = useState([]);
    const [err, setErr] = useState(null);

    useEffect(() => {
        api.get('/api/reports/recent-payments?limit=10')
            .then((r) => setPagos(r.data))
            .catch((e) => setErr(e.message));
    }, []);

    return (
        <>
            <h1>Pagos Recientes</h1>
            <p className="subtitle">Ultimos pagos registrados en el sistema.</p>
            {err && <div className="alert alert-error">{err}</div>}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Monto</th>
                            <th>Metodo</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pagos.length === 0 && (
                            <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-soft)' }}>
                                Sin pagos registrados aun.
                            </td></tr>
                        )}
                        {pagos.map((p) => (
                            <tr key={p.id}>
                                <td>{p.cliente}</td>
                                <td className="amount">{fmtCOP(p.monto)}</td>
                                <td className="green">{p.metodo_pago}</td>
                                <td className="green">{fmtDate(p.fecha)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
