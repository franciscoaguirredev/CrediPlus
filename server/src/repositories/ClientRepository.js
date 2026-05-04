import { db } from '../config/database.js';

const insert = db.prepare(`
    INSERT INTO clientes
        (nombre, apellido, identificacion, direccion, telefono, email,
         estado_civil, ocupacion, ingresos_mensuales, registrado_por)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const findById = db.prepare(`SELECT * FROM clientes WHERE id = ?`);
const findByIdent = db.prepare(`SELECT * FROM clientes WHERE identificacion = ?`);
const list = db.prepare(`SELECT * FROM clientes ORDER BY created_at DESC`);
const search = db.prepare(`
    SELECT * FROM clientes
    WHERE nombre LIKE ? OR apellido LIKE ? OR identificacion LIKE ?
    ORDER BY nombre ASC
`);

export const ClientRepository = {
    findById: (id) => findById.get(id),
    findByIdentificacion: (ident) => findByIdent.get(ident),
    list: () => list.all(),
    search: (q) => {
        const pat = `%${q}%`;
        return search.all(pat, pat, pat);
    },
    create: (c) => insert.run(
        c.nombre, c.apellido, c.identificacion,
        c.direccion ?? null, c.telefono ?? null, c.email ?? null,
        c.estado_civil ?? null, c.ocupacion ?? null,
        c.ingresos_mensuales ?? 0, c.registrado_por
    ).lastInsertRowid
};
