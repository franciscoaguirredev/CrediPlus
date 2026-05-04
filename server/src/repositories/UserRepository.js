import { db } from '../config/database.js';

const findByEmail = db.prepare(`SELECT * FROM usuarios WHERE email = ? AND activo = 1`);
const findById = db.prepare(`SELECT * FROM usuarios WHERE id = ?`);
const insert = db.prepare(`
    INSERT INTO usuarios
        (nombre, apellido, email, password_hash, rol, telefono, direccion,
         ciudad, pais, codigo_postal, identificacion, creado_por)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const list = db.prepare(`
    SELECT id, nombre, apellido, email, rol, telefono, ciudad, pais, identificacion, activo, created_at
    FROM usuarios ORDER BY created_at DESC
`);

export const UserRepository = {
    findByEmail: (email) => findByEmail.get(email),
    findById: (id) => findById.get(id),
    list: () => list.all(),
    create: (u) => insert.run(
        u.nombre, u.apellido, u.email, u.password_hash, u.rol,
        u.telefono ?? null, u.direccion ?? null, u.ciudad ?? null,
        u.pais ?? 'Colombia', u.codigo_postal ?? null, u.identificacion ?? null,
        u.creado_por ?? null
    ).lastInsertRowid
};
