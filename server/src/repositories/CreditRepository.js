import { db } from '../config/database.js';

const list = db.prepare(`
    SELECT c.*, cl.nombre || ' ' || cl.apellido AS cliente_nombre, cl.identificacion
    FROM creditos c
    JOIN clientes cl ON cl.id = c.cliente_id
    ORDER BY c.created_at DESC
`);

const listByCliente = db.prepare(`
    SELECT * FROM creditos WHERE cliente_id = ? ORDER BY created_at DESC
`);

const findById = db.prepare(`
    SELECT c.*, cl.nombre || ' ' || cl.apellido AS cliente_nombre, cl.identificacion
    FROM creditos c
    JOIN clientes cl ON cl.id = c.cliente_id
    WHERE c.id = ?
`);

const cuotasByCredito = db.prepare(`
    SELECT * FROM cuotas WHERE credito_id = ? ORDER BY numero
`);

const pagosByCredito = db.prepare(`
    SELECT p.*, u.nombre || ' ' || u.apellido AS registrado_por_nombre
    FROM pagos p
    JOIN usuarios u ON u.id = p.registrado_por
    WHERE p.credito_id = ?
    ORDER BY p.fecha_pago DESC, p.id DESC
`);

export const CreditRepository = {
    list: () => list.all(),
    listByCliente: (clienteId) => listByCliente.all(clienteId),
    findById: (id) => findById.get(id),
    cuotas: (creditoId) => cuotasByCredito.all(creditoId),
    pagos: (creditoId) => pagosByCredito.all(creditoId)
};
