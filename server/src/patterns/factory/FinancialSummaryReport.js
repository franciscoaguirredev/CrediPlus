// HU10 - Resumen financiero global (capital prestado, intereses, perdidas, etc.)
import { Report } from './Report.js';
import { db } from '../../config/database.js';

export class FinancialSummaryReport extends Report {
    generate({ desde, hasta } = {}) {
        const where = [];
        const args = [];
        if (desde) { where.push("c.created_at >= ?"); args.push(desde); }
        if (hasta) { where.push("c.created_at <= ?"); args.push(hasta + ' 23:59:59'); }
        const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

        const creditos = db.prepare(`
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(monto), 0) AS capital_prestado,
                COALESCE(SUM(saldo_capital), 0) AS saldo_vivo,
                SUM(CASE WHEN estado = 'activo' THEN 1 ELSE 0 END) AS activos,
                SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) AS cancelados,
                SUM(CASE WHEN estado = 'vencido' THEN 1 ELSE 0 END) AS vencidos
            FROM creditos c ${whereSql}
        `).get(...args);

        const pagos = db.prepare(`
            SELECT
                COALESCE(SUM(abono_capital), 0) AS recuperado_capital,
                COALESCE(SUM(abono_interes), 0) AS intereses_ganados,
                COUNT(*) AS total_pagos
            FROM pagos
            ${desde || hasta ? 'WHERE ' + [
                desde ? 'fecha_pago >= ?' : null,
                hasta ? 'fecha_pago <= ?' : null
            ].filter(Boolean).join(' AND ') : ''}
        `).get(...[desde, hasta].filter(Boolean));

        // Cuotas vencidas no cobradas (estimador de cartera en mora)
        const cartera = db.prepare(`
            SELECT
                COUNT(*) AS cuotas_vencidas,
                COALESCE(SUM(total), 0) AS valor_vencido
            FROM cuotas
            WHERE pagada = 0 AND fecha_vencimiento < date('now')
        `).get();

        return {
            type: 'financial-summary',
            generatedAt: new Date().toISOString(),
            params: { desde: desde || null, hasta: hasta || null },
            data: {
                creditos,
                pagos,
                cartera_vencida: cartera
            },
            summary: {
                capital_prestado: creditos.capital_prestado,
                intereses_ganados: pagos.intereses_ganados,
                saldo_pendiente: creditos.saldo_vivo,
                en_mora: cartera.valor_vencido
            }
        };
    }
}
