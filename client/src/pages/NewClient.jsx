import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

const initial = {
    nombre: '', apellido: '', identificacion: '',
    direccion: '', telefono: '', email: '',
    estado_civil: '', ocupacion: '', ingresos_mensuales: ''
};

export default function NewClient() {
    const [form, setForm] = useState(initial);
    const [err, setErr] = useState(null);
    const [busy, setBusy] = useState(false);
    const navigate = useNavigate();

    function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

    async function submit(e) {
        e.preventDefault();
        setErr(null); setBusy(true);
        try {
            await api.post('/api/clients', form);
            navigate('/clientes');
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    }

    return (
        <div className="layout-narrow">
            <h1>Nuevo Cliente</h1>
            {err && <div className="alert alert-error">{err}</div>}
            <form className="card" onSubmit={submit}>
                <div className="form-grid">
                    <div>
                        <label>Nombre</label>
                        <input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} placeholder="Ingrese el nombre" required />
                    </div>
                    <div>
                        <label>Apellido</label>
                        <input value={form.apellido} onChange={(e) => set('apellido', e.target.value)} placeholder="Ingrese el apellido" required />
                    </div>
                    <div className="full">
                        <label>Identificacion</label>
                        <input value={form.identificacion} onChange={(e) => set('identificacion', e.target.value)} placeholder="Ingrese el numero de identificacion" required />
                    </div>
                    <div className="full">
                        <label>Direccion</label>
                        <input value={form.direccion} onChange={(e) => set('direccion', e.target.value)} placeholder="Ingrese la direccion" />
                    </div>
                    <div>
                        <label>Telefono</label>
                        <input value={form.telefono} onChange={(e) => set('telefono', e.target.value)} placeholder="Ingrese el telefono" />
                    </div>
                    <div>
                        <label>Correo electronico</label>
                        <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Ingrese el correo" />
                    </div>
                    <div className="full">
                        <label>Estado Civil</label>
                        <select value={form.estado_civil} onChange={(e) => set('estado_civil', e.target.value)}>
                            <option value="">Seleccione el estado civil</option>
                            <option value="soltero">Soltero(a)</option>
                            <option value="casado">Casado(a)</option>
                            <option value="union libre">Union libre</option>
                            <option value="divorciado">Divorciado(a)</option>
                            <option value="viudo">Viudo(a)</option>
                        </select>
                    </div>
                    <div className="full">
                        <label>Ocupacion</label>
                        <select value={form.ocupacion} onChange={(e) => set('ocupacion', e.target.value)}>
                            <option value="">Seleccione la ocupacion</option>
                            <option value="comerciante">Comerciante</option>
                            <option value="empleado">Empleado</option>
                            <option value="independiente">Independiente</option>
                            <option value="estudiante">Estudiante</option>
                            <option value="ama de casa">Ama de casa</option>
                            <option value="pensionado">Pensionado</option>
                            <option value="otro">Otro</option>
                        </select>
                    </div>
                    <div className="full">
                        <label>Ingresos Mensuales (COP)</label>
                        <input type="number" min="0" value={form.ingresos_mensuales} onChange={(e) => set('ingresos_mensuales', e.target.value)} placeholder="Ingrese los ingresos mensuales" />
                    </div>
                </div>
                <div style={{ marginTop: 22 }}>
                    <button className="btn btn-block" disabled={busy}>
                        {busy ? 'Guardando...' : 'Guardar Cliente'}
                    </button>
                </div>
            </form>
        </div>
    );
}
