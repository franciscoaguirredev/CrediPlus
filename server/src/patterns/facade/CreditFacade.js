// Patron Facade - punto unico para crear creditos
//
// Encapsula:
//   1. Validacion del cliente (RN02, RN03)
//   2. Validacion de parametros (RN04, RN05)
//   3. Construccion del cronograma via Strategy (RN06, RN07)
//   4. Persistencia transaccional de credito + cuotas
//   5. Emision del evento credit.created al EventBus (Observer)
//
// El controller HTTP solo conoce este metodo, no las piezas internas.

import { db } from '../../config/database.js';
import { resolveStrategy } from '../strategy/index.js';
import { eventBus, Events } from '../observer/index.js';

const insertCredito = db.prepare(`
    INSERT INTO creditos
        (cliente_id, usuario_id, monto, tasa_interes_mensual, plazo_cuotas,
         frecuencia, fecha_inicio, estrategia, saldo_capital, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'activo')
`);

const insertCuota = db.prepare(`
    INSERT INTO cuotas (credito_id, numero, fecha_vencimiento, capital, interes, total)
    VALUES (?, ?, ?, ?, ?, ?)
`);

const getCliente = db.prepare(`SELECT * FROM clientes WHERE id = ?`);
const getCredito = db.prepare(`SELECT * FROM creditos WHERE id = ?`);
const getCuotas = db.prepare(`SELECT * FROM cuotas WHERE credito_id = ? ORDER BY numero`);

export class CreditFacade {
    /**
     * @param {object} input
     * @param {number} input.clienteId
     * @param {number} input.usuarioId        usuario autenticado
     * @param {number} input.monto
     * @param {number} input.tasaInteresMensual    en decimal: 0.10 == 10%
     * @param {number} input.plazoCuotas
     * @param {'diaria'|'semanal'|'quincenal'|'mensual'} input.frecuencia
     * @param {string} input.fechaInicio       'YYYY-MM-DD'
     * @param {'plana'|'francesa'} input.estrategia
     */
    createCredit(input) {
        // Validaciones de negocio
        const cliente = getCliente.get(input.clienteId);
        if (!cliente) throw httpError(404, 'Cliente no encontrado');
        if (!cliente.nombre || !cliente.identificacion || !cliente.telefono) {
            throw httpError(400, 'El cliente no tiene los datos minimos requeridos (RN03)');
        }
        if (!(input.monto > 0)) throw httpError(400, 'Monto debe ser mayor a 0 (RN04)');
        if (!(input.tasaInteresMensual >= 0)) throw httpError(400, 'Tasa de interes invalida (RN05)');
        if (!(input.plazoCuotas > 0 && Number.isInteger(input.plazoCuotas))) {
            throw httpError(400, 'Plazo invalido');
        }

        const strategy = resolveStrategy(input.estrategia);
        const cuotas = strategy.buildSchedule({
            monto: input.monto,
            tasaInteresMensual: input.tasaInteresMensual,
            plazoCuotas: input.plazoCuotas,
            frecuencia: input.frecuencia,
            fechaInicio: input.fechaInicio
        });

        // Persistencia atomica
        const tx = db.transaction(() => {
            const result = insertCredito.run(
                input.clienteId,
                input.usuarioId,
                input.monto,
                input.tasaInteresMensual,
                input.plazoCuotas,
                input.frecuencia,
                input.fechaInicio,
                strategy.name,
                input.monto
            );
            const creditoId = result.lastInsertRowid;
            for (const c of cuotas) {
                insertCuota.run(creditoId, c.numero, c.fecha_vencimiento, c.capital, c.interes, c.total);
            }
            return creditoId;
        });

        const creditoId = tx();
        eventBus.publish(Events.CREDIT_CREATED, {
            creditoId,
            clienteId: input.clienteId,
            monto: input.monto,
            estrategia: strategy.name
        });

        return this.getCreditWithSchedule(creditoId);
    }

    getCreditWithSchedule(id) {
        const credito = getCredito.get(id);
        if (!credito) return null;
        return { ...credito, cronograma: getCuotas.all(id) };
    }
}

function httpError(status, message) {
    const e = new Error(message);
    e.status = status;
    return e;
}

export const creditFacade = new CreditFacade();
