// HU15 - Cartera vencida: creditos con cuotas con fecha pasada y sin pago
import { Report } from './Report.js';
import { db } from '../../config/database.js';

export class OverduePortfolioReport extends Report {
    generate() {
        const rows = db.prepare(`
            SELECT
                c.id AS credito_id,
                cl.nombre || ' ' || cl.apellido AS cliente,
                cl.identificacion,
                cl.telefono,
                c.monto,
                c.saldo_capital,
                COUNT(q.id) AS cuotas_vencidas,
                COALESCE(SUM(q.total), 0) AS valor_vencido,
                MIN(q.fecha_vencimiento) AS primera_cuota_vencida
            FROM creditos c
            JOIN clientes cl ON cl.id = c.cliente_id
            JOIN cuotas q ON q.credito_id = c.id
            WHERE q.pagada = 0
              AND q.fecha_vencimiento < date('now')
              AND c.estado <> 'cancelado'
            GROUP BY c.id
            ORDER BY primera_cuota_vencida ASC
        `).all();

        return {
            type: 'overdue-portfolio',
            generatedAt: new Date().toISOString(),
            data: rows,
            summary: {
                creditos_en_mora: rows.length,
                valor_total_vencido: rows.reduce((s, r) => s + r.valor_vencido, 0)
            }
        };
    }
}
