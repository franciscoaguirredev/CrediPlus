import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fmtCOP, fmtDate } from '../api/client.js';

export default function CreditDetail() {
    const { id } = useParams();
    const [credito, setCredito] = useState(null);
    const [pagos, setPagos] = useState([]);
    const [err, setErr] = useState(null);

    useEffect(() => {
        Promise.all([
            api.get(`/api/credits/${id}`),
            api.get(`/api/credits/${id}/payments`)
        ])
            .then(([c, p]) => { setCredito(c); setPagos(p); })
            .catch((e) => setErr(e.message));
    }, [id]);

    if (err) return <div className="alert alert-error">{err}</div>;
    if (!credito) return <p>Cargando credito...</p>;

    return (
        <>
            <div className="actions-bar">
                <h1>Credito #{credito.id}</h1>
                <Link className="btn" to={`/pagos/nuevo?credito=${credito.id}`}>+ Registrar Pago</Link>
            </div>
            <div className="kpi-grid">
                <div className="kpi"><h3>Cliente</h3><div className="value" style={{ fontSize: 18 }}>{credito.cliente_nombre}</div><div className="sub">{credito.identificacion}</div></div>
                <div className="kpi"><h3>Monto</h3><div className="value">{fmtCOP(credito.monto)}</div><div className="sub">{credito.estrategia}</div></div>
                <div className="kpi"><h3>Saldo de capital</h3><div className="value">{fmtCOP(credito.saldo_capital)}</div></div>
                <div className="kpi"><h3>Estado</h3><div className="value" style={{ fontSize: 18 }}>
                    <span className={`badge badge-${credito.estado}`}>{credito.estado}</span>
                </div></div>
            </div>

            <h2>Cronograma</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Vencimiento</th>
                            <th>Capital</th>
                            <th>Interes</th>
                            <th>Total cuota</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {credito.cronograma.map((c) => (
                            <tr key={c.id}>
                                <td>{c.numero}</td>
                                <td>{fmtDate(c.fecha_vencimiento)}</td>
                                <td className="amount">{fmtCOP(c.capital)}</td>
                                <td className="amount">{fmtCOP(c.interes)}</td>
                                <td className="amount">{fmtCOP(c.total)}</td>
                                <td>
                                    {c.pagada
                                        ? <span className="badge badge-pagada">Pagada</span>
                                        : new Date(c.fecha_vencimiento) < new Date() ? <span className="badge badge-vencido">Vencida</span> : <span className="badge badge-activo">Pendiente</span>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h2>Historial de pagos</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Monto</th>
                            <th>Abono interes</th>
                            <th>Abono capital</th>
                            <th>Metodo</th>
                            <th>Registro</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pagos.length === 0 && (
                            <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-soft)' }}>Sin pagos.</td></tr>
                        )}
                        {pagos.map((p) => (
                            <tr key={p.id}>
                                <td>{fmtDate(p.fecha_pago)}</td>
                                <td className="amount">{fmtCOP(p.monto_pagado)}</td>
                                <td className="amount">{fmtCOP(p.abono_interes)}</td>
                                <td className="amount">{fmtCOP(p.abono_capital)}</td>
                                <td className="green">{p.metodo_pago}</td>
                                <td>{p.registrado_por_nombre}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
