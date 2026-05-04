import { db } from '../config/database.js';

const insert = db.prepare(`
    INSERT INTO pagos (credito_id, fecha_pago, monto_pagado, metodo_pago, registrado_por)
    VALUES (?, ?, ?, ?, ?)
`);
const findById = db.prepare(`SELECT * FROM pagos WHERE id = ?`);

export const PaymentRepository = {
    create: (p) => insert.run(
        p.credito_id, p.fecha_pago, p.monto_pagado, p.metodo_pago, p.registrado_por
    ).lastInsertRowid,
    findById: (id) => findById.get(id)
};
