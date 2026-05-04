// Pantalla Home - "Pagos Recientes"
import { Report } from './Report.js';
import { db } from '../../config/database.js';

export class RecentPaymentsReport extends Report {
    generate({ limit = 10 } = {}) {
        const rows = db.prepare(`
            SELECT
                p.id,
                p.fecha_pago AS fecha,
                p.monto_pagado AS monto,
                p.metodo_pago,
                cl.nombre || ' ' || cl.apellido AS cliente,
                p.credito_id
            FROM pagos p
            JOIN creditos c ON c.id = p.credito_id
            JOIN clientes cl ON cl.id = c.cliente_id
            ORDER BY p.fecha_pago DESC, p.id DESC
            LIMIT ?
        `).all(Number(limit));

        return {
            type: 'recent-payments',
            generatedAt: new Date().toISOString(),
            data: rows,
            summary: { mostrados: rows.length }
        };
    }
}
