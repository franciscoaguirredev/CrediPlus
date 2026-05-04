import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, role }) {
    const { user, loading } = useAuth();
    if (loading) return <div style={{ padding: 40 }}>Cargando...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (role && user.rol !== role) {
        return (
            <main>
                <div className="alert alert-error">
                    Tu rol ({user.rol}) no tiene acceso a esta seccion.
                </div>
            </main>
        );
    }
    return children;
}
