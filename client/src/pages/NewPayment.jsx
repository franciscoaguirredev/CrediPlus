import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, fmtCOP, fmtDate } from '../api/client.js';

export default function NewPayment() {
    const [search] = useSearchParams();
    const navigate = useNavigate();
    const [creditos, setCreditos] = useState([]);
    const [creditoId, setCreditoId] = useState(search.get('credito') || '');
    const [credito, setCredito] = useState(null);
    const [pagos, setPagos] = useState([]);
    const [form, setForm] = useState({
        monto: '', fecha: new Date().toISOString().slice(0, 10), metodo: 'efectivo'
    });
    const [err, setErr] = useState(null);
    const [ok, setOk] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        api.get('/api/credits').then((rows) => setCreditos(rows.filter((c) => c.estado !== 'cancelado')));
    }, []);

    useEffect(() => {
        if (!creditoId) { setCredito(null); setPagos([]); return; }
        api.get(`/api/credits/${creditoId}`).then(setCredito).catch(() => setCredito(null));
        api.get(`/api/credits/${creditoId}/payments`).then(setPagos).catch(() => setPagos([]));
    }, [creditoId]);

    async function submit(e) {
        e.preventDefault();
        setErr(null); setOk(null); setBusy(true);
        try {
            const r = await api.post('/api/payments', {
                credito_id: Number(creditoId),
                monto_pagado: Number(form.monto),
                fecha_pago: form.fecha,
                metodo_pago: form.metodo
            });
            setOk(`Pago registrado: interes ${fmtCOP(r.pago.abono_interes)}, capital ${fmtCOP(r.pago.abono_capital)}`);
            setForm({ ...form, monto: '' });
            // refrescar
            const [c, p] = await Promise.all([
                api.get(`/api/credits/${creditoId}`),
                api.get(`/api/credits/${creditoId}/payments`)
            ]);
            setCredito(c); setPagos(p);
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    }

    return (
        <div className="layout-narrow">
            <h1>Registrar Pago</h1>
            {credito && (
                <p className="subtitle">
                    Cliente: <strong>{credito.cliente_nombre}</strong> &nbsp;·&nbsp;
                    Saldo capital: {fmtCOP(credito.saldo_capital)} &nbsp;·&nbsp;
                    Estado: <span className={`badge badge-${credito.estado}`}>{credito.estado}</span>
                </p>
            )}
            {err && <div className="alert alert-error">{err}</div>}
            {ok && <div className="alert alert-success">{ok}</div>}
            <form className="card" onSubmit={submit}>
                <div className="form-row">
                    <label>Credito</label>
                    <select required value={creditoId} onChange={(e) => setCreditoId(e.target.value)}>
                        <option value="">Seleccione un credito activo</option>
                        {creditos.map((c) => (
                            <option key={c.id} value={c.id}>
                                #{c.id} - {c.cliente_nombre} (saldo {fmtCOP(c.saldo_capital)})
                            </option>
                        ))}
                    </select>
                </div>
                <div className="form-row">
                    <label>Monto del Pago (COP)</label>
                    <input type="number" min="1" required value={form.monto}
                           onChange={(e) => setForm({ ...form, monto: e.target.value })} />
                </div>
                <div className="form-row">
                    <label>Fecha del Pago</label>
                    <input type="date" required value={form.fecha}
                           max={new Date().toISOString().slice(0, 10)}
                           onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
                </div>
                <div className="form-row">
                    <label>Metodo de Pago</label>
                    <select value={form.metodo} onChange={(e) => setForm({ ...form, metodo: e.target.value })}>
                        <option value="efectivo">Efectivo</option>
                        <option value="transferencia">Transferencia</option>
                        <option value="consignacion">Consignacion</option>
                    </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="btn" disabled={busy || !creditoId}>
                        {busy ? 'Guardando...' : 'Registrar Pago'}
                    </button>
                </div>
            </form>

            <h2>Historial de Pagos</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead><tr><th>Fecha</th><th>Monto</th><th>Metodo</th></tr></thead>
                    <tbody>
                        {pagos.length === 0 && (
                            <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-soft)' }}>Sin pagos.</td></tr>
                        )}
                        {pagos.map((p) => (
                            <tr key={p.id}>
                                <td className="green">{fmtDate(p.fecha_pago)}</td>
                                <td className="amount">{fmtCOP(p.monto_pagado)}</td>
                                <td className="green">{p.metodo_pago}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
