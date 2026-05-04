import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.js';
import { UserRepository } from '../repositories/UserRepository.js';

export function login(req, res) {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email y contrasena requeridos' });

    const user = UserRepository.findByEmail(email.toLowerCase().trim());
    if (!user) return res.status(401).json({ error: 'Credenciales invalidas' });

    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Credenciales invalidas' });

    const token = jwt.sign(
        { uid: user.id, rol: user.rol },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
        token,
        user: {
            id: user.id, nombre: user.nombre, apellido: user.apellido,
            email: user.email, rol: user.rol
        }
    });
}

export function me(req, res) {
    res.json({ user: req.user });
}
