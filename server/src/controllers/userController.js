import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/UserRepository.js';

export function listUsers(_req, res) {
    res.json(UserRepository.list());
}

// HU03 - Solo el prestamista crea cobradores (validado por requireRole)
export function createUser(req, res) {
    const b = req.body || {};
    const required = ['nombre', 'apellido', 'email', 'password', 'rol'];
    for (const f of required) {
        if (!b[f]) return res.status(400).json({ error: `Campo requerido: ${f}` });
    }
    if (!['cobrador', 'prestamista'].includes(b.rol)) {
        return res.status(400).json({ error: 'Rol invalido' });
    }
    if (UserRepository.findByEmail(b.email.toLowerCase().trim())) {
        return res.status(409).json({ error: 'Ya existe un usuario con ese email' });
    }

    const password_hash = bcrypt.hashSync(b.password, 10);
    const id = UserRepository.create({
        nombre: b.nombre.trim(),
        apellido: b.apellido.trim(),
        email: b.email.toLowerCase().trim(),
        password_hash,
        rol: b.rol,
        telefono: b.telefono,
        direccion: b.direccion,
        ciudad: b.ciudad,
        pais: b.pais || 'Colombia',
        codigo_postal: b.codigo_postal,
        identificacion: b.identificacion,
        creado_por: req.user.id
    });
    res.status(201).json({ id });
}
