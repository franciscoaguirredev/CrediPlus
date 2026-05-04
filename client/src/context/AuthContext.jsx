import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = api.getToken();
        if (!token) { setLoading(false); return; }
        api.get('/api/auth/me')
            .then((r) => setUser(r.user))
            .catch(() => api.clearToken())
            .finally(() => setLoading(false));
    }, []);

    async function login(email, password) {
        const r = await api.post('/api/auth/login', { email, password });
        api.setToken(r.token);
        setUser(r.user);
        return r.user;
    }

    function logout() {
        api.clearToken();
        setUser(null);
    }

    return (
        <AuthCtx.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthCtx.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthCtx);
    if (!ctx) throw new Error('useAuth fuera del AuthProvider');
    return ctx;
}
