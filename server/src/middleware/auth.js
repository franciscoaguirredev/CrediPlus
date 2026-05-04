import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.js';
import { UserRepository } from '../repositories/UserRepository.js';

export function authenticate(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Token requerido' });

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        const user = UserRepository.findById(payload.uid);
        if (!user || !user.activo) return res.status(401).json({ error: 'Usuario invalido' });
        req.user = {
            id: user.id,
            nombre: user.nombre,
            apellido: user.apellido,
            email: user.email,
            rol: user.rol
        };
        next();
    } catch {
        return res.status(401).json({ error: 'Token invalido o expirado' });
    }
}

export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) return res.status(401).json({ error: 'No autenticado' });
        if (!roles.includes(req.user.rol)) {
            return res.status(403).json({ error: 'Permisos insuficientes' });
        }
        next();
    };
}
