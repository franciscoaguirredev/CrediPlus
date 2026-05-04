// Listener Observer - aplica un pago: distribuye en interes/capital,
// marca cuotas pagadas, actualiza saldo del credito y cambia estado a
// 'cancelado' si saldo == 0 (RN08, RN09, RN12).
//
// El payload trae el id del pago recien insertado y el monto bruto.
// El listener corre dentro de una transaccion para que la asignacion sea atomica.
import { db } from '../../config/database.js';

const getCuotasPendientes = db.prepare(`
    SELECT * FROM cuotas
    WHERE credito_id = ? AND pagada = 0
    ORDER BY numero ASC
`);

const updateCuotaPagada = db.prepare(`
    UPDATE cuotas SET pagada = 1, fecha_pago = ? WHERE id = ?
`);

const updatePagoBreakdown = db.prepare(`
    UPDATE pagos SET abono_capital = ?, abono_interes = ? WHERE id = ?
`);

const updateCredito = db.prepare(`
    UPDATE creditos SET saldo_capital = ?, estado = ? WHERE id = ?
`);

const getCredito = db.prepare(`SELECT * FROM creditos WHERE id = ?`);

export function paymentAppliedListener({ pagoId, creditoId, monto, fechaPago }) {
    const tx = db.transaction(() => {
        const credito = getCredito.get(creditoId);
        if (!credito) throw new Error(`Credito ${creditoId} no existe`);

        const cuotas = getCuotasPendientes.all(creditoId);
        let restante = monto;
        let abonoCapitalTotal = 0;
        let abonoInteresTotal = 0;

        // RN08: aplicar primero a interes, luego a capital, cuota por cuota
        for (const cuota of cuotas) {
            if (restante <= 0) break;

            // Interes de la cuota se cubre primero
            const aInteres = Math.min(cuota.interes, restante);
            restante -= aInteres;
            abonoInteresTotal += aInteres;

            // Lo que queda va a capital de esta cuota
            const aCapital = Math.min(cuota.capital, restante);
            restante -= aCapital;
            abonoCapitalTotal += aCapital;

            // Solo se marca pagada si interes + capital de la cuota quedaron cubiertos
            if (aInteres >= cuota.interes - 0.005 && aCapital >= cuota.capital - 0.005) {
                updateCuotaPagada.run(fechaPago, cuota.id);
            } else {
                // Pago parcial dentro de la cuota: no se marca pagada (RN18)
                break;
            }
        }

        const round2 = (n) => Math.round(n * 100) / 100;
        abonoCapitalTotal = round2(abonoCapitalTotal);
        abonoInteresTotal = round2(abonoInteresTotal);

        const nuevoSaldo = round2(credito.saldo_capital - abonoCapitalTotal);
        const nuevoEstado = nuevoSaldo <= 0.005 ? 'cancelado' : credito.estado;

        updatePagoBreakdown.run(abonoCapitalTotal, abonoInteresTotal, pagoId);
        updateCredito.run(Math.max(0, nuevoSaldo), nuevoEstado, creditoId);
    });

    tx();
}
