import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const isPrestamista = user?.rol === 'prestamista';

    const initials = user
        ? (user.nombre[0] + (user.apellido?.[0] || '')).toUpperCase()
        : '';

    return (
        <header className="navbar">
            <span className="brand">CrediPlus</span>
            <nav className="links">
                <NavLink to="/" end>Inicio</NavLink>
                <NavLink to="/clientes">Clientes</NavLink>
                <NavLink to="/creditos">Creditos</NavLink>
                <NavLink to="/pagos/nuevo">Pagos</NavLink>
                {isPrestamista && <NavLink to="/informes">Informes</NavLink>}
                {isPrestamista && <NavLink to="/agentes">Agentes</NavLink>}
            </nav>
            <span className="spacer" />
            <span className="user">
                <span className="avatar">{initials}</span>
                <span>{user?.nombre} ({user?.rol})</span>
                <button className="btn btn-link" onClick={() => { logout(); navigate('/login'); }}>
                    Salir
                </button>
            </span>
        </header>
    );
}
