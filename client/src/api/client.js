// Cliente HTTP minimal con manejo de token JWT en localStorage
const TOKEN_KEY = 'crediplus_token';

function authHeaders() {
    const token = localStorage.getItem(TOKEN_KEY);
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(method, url, body) {
    const opts = {
        method,
        headers: { 'Content-Type': 'application/json', ...authHeaders() }
    };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try { errMsg = (await res.json()).error || errMsg; } catch {}
        throw new Error(errMsg);
    }
    if (res.status === 204) return null;
    return res.json();
}

export const api = {
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    put: (url, body) => request('PUT', url, body),
    setToken: (token) => localStorage.setItem(TOKEN_KEY, token),
    clearToken: () => localStorage.removeItem(TOKEN_KEY),
    getToken: () => localStorage.getItem(TOKEN_KEY)
};

export const fmtCOP = (n) => {
    if (n === null || n === undefined || isNaN(n)) return '$0 COP';
    return '$' + Number(n).toLocaleString('es-CO', { maximumFractionDigits: 0 }) + ' COP';
};

export const fmtDate = (s) => {
    if (!s) return '';
    const d = new Date(s);
    if (isNaN(d)) return s;
    return d.toLocaleDateString('es-CO', { year: 'numeric', month: '2-digit', day: '2-digit' });
};
