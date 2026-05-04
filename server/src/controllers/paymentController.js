// HU09 - registrar pago. Inserta el pago crudo y publica el evento;
// el Observer (PaymentAppliedListener) hace el desglose y la actualizacion.
import { PaymentRepository } from '../repositories/PaymentRepository.js';
import { CreditRepository } from '../repositories/CreditRepository.js';
import { eventBus, Events } from '../patterns/observer/index.js';

export function createPayment(req, res) {
    const b = req.body || {};
    const credito_id = Number(b.credito_id);
    const monto_pagado = Number(b.monto_pagado);
    const fecha_pago = (b.fecha_pago || '').slice(0, 10);
    const metodo_pago = b.metodo_pago;

    if (!credito_id) return res.status(400).json({ error: 'credito_id requerido' });
    if (!(monto_pagado > 0)) return res.status(400).json({ error: 'Monto debe ser mayor a 0 (RN10)' });
    if (!fecha_pago) return res.status(400).json({ error: 'fecha_pago requerida' });
    if (fecha_pago > new Date().toISOString().slice(0, 10)) {
        return res.status(400).json({ error: 'La fecha de pago no puede ser futura (RN19)' });
    }
    if (!['efectivo', 'transferencia', 'consignacion'].includes(metodo_pago)) {
        return res.status(400).json({ error: 'Metodo de pago invalido' });
    }
    const credito = CreditRepository.findById(credito_id);
    if (!credito) return res.status(404).json({ error: 'Credito no existe' });
    if (credito.estado === 'cancelado') {
        return res.status(400).json({ error: 'El credito ya esta cancelado' });
    }

    const pagoId = PaymentRepository.create({
        credito_id, fecha_pago, monto_pagado, metodo_pago,
        registrado_por: req.user.id
    });

    // Observer aplica desglose, marca cuotas, ajusta saldo y estado
    eventBus.publish(Events.PAYMENT_REGISTERED, {
        pagoId, creditoId: credito_id, monto: monto_pagado, fechaPago: fecha_pago
    });

    res.status(201).json({
        id: pagoId,
        pago: PaymentRepository.findById(pagoId),
        credito_actualizado: CreditRepository.findById(credito_id)
    });
}
