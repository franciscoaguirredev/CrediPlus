import { useEffect, useState } from 'react';
import { api } from '../api/client.js';

const initial = {
    nombre: '', apellido: '', telefono: '', email: '',
    direccion: '', pais: 'Colombia', ciudad: '', codigo_postal: '',
    identificacion: '', rol: 'cobrador',
    password: '', confirm: ''
};

export default function NewAgent() {
    const [form, setForm] = useState(initial);
    const [users, setUsers] = useState([]);
    const [err, setErr] = useState(null);
    const [ok, setOk] = useState(null);
    const [busy, setBusy] = useState(false);

    function load() { api.get('/api/users').then(setUsers).catch(() => {}); }
    useEffect(() => { load(); }, []);

    function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

    async function submit(e) {
        e.preventDefault();
        setErr(null); setOk(null);
        if (form.password !== form.confirm) {
            setErr('Las contrasenas no coinciden');
            return;
        }
        setBusy(true);
        try {
            const { confirm: _ignored, ...payload } = form;
            await api.post('/api/users', payload);
            setOk('Agente creado correctamente');
            setForm(initial);
            load();
        } catch (e) { setErr(e.message); } finally { setBusy(false); }
    }

    return (
        <div className="layout-narrow">
            <h1>Registrar Nuevo Agente</h1>
            {err && <div className="alert alert-error">{err}</div>}
            {ok && <div className="alert alert-success">{ok}</div>}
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
                    <div>
                        <label>Telefono</label>
                        <input value={form.telefono} onChange={(e) => set('telefono', e.target.value)} placeholder="Ingrese el telefono" />
                    </div>
                    <div>
                        <label>Correo Electronico</label>
                        <input type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="Ingrese el correo" />
                    </div>
                    <div className="full">
                        <label>Direccion</label>
                        <input value={form.direccion} onChange={(e) => set('direccion', e.target.value)} placeholder="Ingrese la direccion" />
                    </div>
                    <div>
                        <label>Pais</label>
                        <input value={form.pais} onChange={(e) => set('pais', e.target.value)} />
                    </div>
                    <div>
                        <label>Ciudad</label>
                        <input value={form.ciudad} onChange={(e) => set('ciudad', e.target.value)} />
                    </div>
                    <div>
                        <label>Codigo Postal</label>
                        <input value={form.codigo_postal} onChange={(e) => set('codigo_postal', e.target.value)} placeholder="Ingrese el codigo postal" />
                    </div>
                    <div>
                        <label>Numero de Identificacion</label>
                        <input value={form.identificacion} onChange={(e) => set('identificacion', e.target.value)} placeholder="Cedula" />
                    </div>
                    <div className="full">
                        <label>Rol</label>
                        <select value={form.rol} onChange={(e) => set('rol', e.target.value)}>
                            <option value="cobrador">Cobrador</option>
                            <option value="prestamista">Prestamista</option>
                        </select>
                    </div>
                    <div>
                        <label>Contrasena</label>
                        <input type="password" required value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="Ingrese la contrasena" />
                    </div>
                    <div>
                        <label>Confirmar Contrasena</label>
                        <input type="password" required value={form.confirm} onChange={(e) => set('confirm', e.target.value)} placeholder="Confirme la contrasena" />
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 22 }}>
                    <button className="btn" disabled={busy}>{busy ? 'Guardando...' : 'Registrar'}</button>
                </div>
            </form>

            <h2>Agentes registrados</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Ciudad</th><th>Identificacion</th></tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id}>
                                <td>{u.nombre} {u.apellido}</td>
                                <td>{u.email}</td>
                                <td><span className="badge badge-pagada">{u.rol}</span></td>
                                <td>{u.ciudad}</td>
                                <td>{u.identificacion}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
