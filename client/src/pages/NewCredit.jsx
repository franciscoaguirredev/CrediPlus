import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

export default function NewCredit() {
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [form, setForm] = useState({
        cliente_id: '', monto: '', plazo_cuotas: '',
        tasa_interes_mensual: '', frecuencia: 'mensual',
        fecha_inicio: new Date().toISOString().slice(0, 10),
        estrategia: 'plana'
    });
    const [err, setErr] = useState(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        api.get('/api/clients').then(setClients).catch((e) => setErr(e.message));
    }, []);

    function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

    async function submit(e) {
        e.preventDefault();
        setErr(null); setBusy(true);
        try {
            const credito = await api.post('/api/credits', {
                cliente_id: Number(form.cliente_id),
                monto: Number(form.monto),
                plazo_cuotas: Number(form.plazo_cuotas),
                tasa_interes_mensual: Number(form.tasa_interes_mensual),
                frecuencia: form.frecuencia,
                fecha_inicio: form.fecha_inicio,
                estrategia: form.estrategia
            });
            navigate(`/creditos/${credito.id}`);
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    }

    return (
        <div className="layout-narrow">
            <h1>Solicitud de Credito</h1>
            {err && <div className="alert alert-error">{err}</div>}
            <form className="card" onSubmit={submit}>
                <div className="form-row">
                    <label>Cliente</label>
                    <select required value={form.cliente_id} onChange={(e) => set('cliente_id', e.target.value)}>
                        <option value="">Seleccione el cliente</option>
                        {clients.map((c) => (
                            <option key={c.id} value={c.id}>{c.nombre} {c.apellido} - {c.identificacion}</option>
                        ))}
                    </select>
                </div>
                <div className="form-row">
                    <label>Valor (Pesos Colombianos)</label>
                    <input type="number" min="1" required value={form.monto}
                           onChange={(e) => set('monto', e.target.value)} placeholder="Monto del credito" />
                </div>
                <div className="form-grid">
                    <div>
                        <label>Numero de Cuotas</label>
                        <input type="number" min="1" required value={form.plazo_cuotas}
                               onChange={(e) => set('plazo_cuotas', e.target.value)} placeholder="Ej: 6" />
                    </div>
                    <div>
                        <label>Frecuencia</label>
                        <select value={form.frecuencia} onChange={(e) => set('frecuencia', e.target.value)}>
                            <option value="mensual">Mensual</option>
                            <option value="quincenal">Quincenal</option>
                            <option value="semanal">Semanal</option>
                            <option value="diaria">Diaria</option>
                        </select>
                    </div>
                    <div>
                        <label>Interes mensual (decimal, ej: 0.10 para 10%)</label>
                        <input type="number" step="0.01" min="0" required value={form.tasa_interes_mensual}
                               onChange={(e) => set('tasa_interes_mensual', e.target.value)} placeholder="0.10" />
                    </div>
                    <div>
                        <label>Fecha de inicio</label>
                        <input type="date" required value={form.fecha_inicio}
                               onChange={(e) => set('fecha_inicio', e.target.value)} />
                    </div>
                    <div className="full">
                        <label>Estrategia de calculo</label>
                        <select value={form.estrategia} onChange={(e) => set('estrategia', e.target.value)}>
                            <option value="plana">Interes plano (gota a gota)</option>
                            <option value="francesa">Amortizacion francesa (cuota fija)</option>
                        </select>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
                    <button className="btn" disabled={busy}>{busy ? 'Guardando...' : 'Guardar'}</button>
                </div>
            </form>
        </div>
    );
}
