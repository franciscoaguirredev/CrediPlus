import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [err, setErr] = useState(null);
    const [loading, setLoading] = useState(false);

    async function submit(e) {
        e.preventDefault();
        setErr(null);
        setLoading(true);
        try {
            await login(email.trim().toLowerCase(), password);
            navigate('/');
        } catch (e) {
            setErr(e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-shell">
            <div className="card login-card">
                <h1>Bienvenido a CrediPlus</h1>
                {err && <div className="alert alert-error">{err}</div>}
                <form onSubmit={submit}>
                    <div className="form-row">
                        <input
                            placeholder="Correo"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-row">
                        <input
                            placeholder="Contrasena"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-row" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                            id="remember" type="checkbox" style={{ width: 'auto' }}
                            checked={remember} onChange={(e) => setRemember(e.target.checked)}
                        />
                        <label htmlFor="remember" style={{ margin: 0 }}>Recordarme</label>
                    </div>
                    <button className="btn btn-block" disabled={loading}>
                        {loading ? 'Ingresando...' : 'Ingresar'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13 }}>
                    <a href="#">Recuperar contrasena</a>
                </p>
                <p style={{ fontSize: 12, color: 'var(--text-soft)', marginTop: 24, textAlign: 'center' }}>
                    Demo: prestamista@crediplus.co / Admin123!
                </p>
            </div>
        </div>
    );
}
